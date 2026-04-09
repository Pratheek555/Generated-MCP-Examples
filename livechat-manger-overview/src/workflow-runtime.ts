import { z, ZodError } from 'zod';
import { jsonSchemaToZod } from 'json-schema-to-zod';
import axios, { type AxiosError, type AxiosRequestConfig } from 'axios';


export type JsonObject = Record<string, any>;

export interface McpToolDefinition {
    name: string;
    description: string;
    inputSchema: any;
    method: string;
    pathTemplate: string;
    executionParameters: {
        name: string;
        in: string;
        argName: string;
        aliases?: string[];
    }[];
    requestBodyContentType: string | undefined;
    securityRequirements: any[];
}

export interface OperationExecutionResult {
    status: number;
    headers: Record<string, string | string[] | undefined>;
    data: unknown;
}

export class OperationValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'OperationValidationError';
    }
}

export class WorkflowAuthenticationError extends Error {
    constructor(
        message: string,
        readonly operation: string | null = null,
    ) {
        super(message);
        this.name = 'WorkflowAuthenticationError';
    }
}

export function formatApiError(error: AxiosError): string {
    let message = 'API request failed.';
    if (error.response) {
        message = `API Error: Status ${error.response.status} (${error.response.statusText || 'Status text not available'}). `;
        const responseData = error.response.data;
        const maxLen = 400;
        if (typeof responseData === 'string') {
            message += `Response: ${responseData.substring(0, maxLen)}${responseData.length > maxLen ? '...' : ''}`;
        } else if (responseData) {
            try {
                const jsonString = JSON.stringify(responseData);
                message += `Response: ${jsonString.substring(0, maxLen)}${jsonString.length > maxLen ? '...' : ''}`;
            } catch {
                message += 'Response: [Could not serialize data]';
            }
        } else {
            message += 'No response body received.';
        }
    } else if (error.request) {
        message = 'API Network Error: No response received from server.';
        if (error.code) message += ` (Code: ${error.code})`;
    } else {
        message += `API Request Setup Error: ${error.message}`;
    }
    return message;
}

export function getZodSchemaFromJsonSchema(jsonSchema: any, toolName: string): z.ZodTypeAny {
    if (typeof jsonSchema !== 'object' || jsonSchema === null) {
        return z.object({}).passthrough();
    }
    try {
        const zodSchemaString = jsonSchemaToZod(jsonSchema);
        const zodSchema = eval(zodSchemaString);
        if (typeof zodSchema?.parse !== 'function') {
            throw new Error('Eval did not produce a valid Zod schema.');
        }
        return zodSchema as z.ZodTypeAny;
    } catch (err: any) {
        console.error(`Failed to generate/evaluate Zod schema for '${toolName}':`, err);
        return z.object({}).passthrough();
    }
}

export function normalizeOperationArguments(
    rawArgs: JsonObject,
    definition: McpToolDefinition
): JsonObject {
    const normalizedArgs: JsonObject = { ...rawArgs };
    const reservedKeys = new Set<string>([
        'requestBody',
        ...definition.executionParameters.map((param) => param.argName),
    ]);

    definition.executionParameters.forEach((param) => {
        const candidateKeys = [param.argName, ...(param.aliases ?? []), param.name];

        for (const key of candidateKeys) {
            if (Object.prototype.hasOwnProperty.call(rawArgs, key)) {
                normalizedArgs[param.argName] = rawArgs[key];
                break;
            }
        }

        for (const key of candidateKeys) {
            if (key !== param.argName && !reservedKeys.has(key)) {
                delete normalizedArgs[key];
            }
        }
    });

    return normalizedArgs;
}

function getRequestBodySchema(definition: McpToolDefinition): JsonObject | undefined {
    const inputSchema = definition.inputSchema;
    if (typeof inputSchema !== 'object' || inputSchema === null || Array.isArray(inputSchema)) {
        return undefined;
    }

    const properties = inputSchema.properties;
    if (typeof properties !== 'object' || properties === null || Array.isArray(properties)) {
        return undefined;
    }

    const requestBodySchema = properties.requestBody;
    if (typeof requestBodySchema !== 'object' || requestBodySchema === null || Array.isArray(requestBodySchema)) {
        return undefined;
    }

    return requestBodySchema;
}

function schemaHasRequiredFields(schema: unknown): boolean {
    if (typeof schema !== 'object' || schema === null || Array.isArray(schema)) {
        return false;
    }

    if (Array.isArray((schema as JsonObject).required) && (schema as JsonObject).required.length > 0) {
        return true;
    }

    for (const key of ['allOf', 'anyOf', 'oneOf'] as const) {
        const variants = (schema as JsonObject)[key];
        if (Array.isArray(variants) && variants.some((variant) => schemaHasRequiredFields(variant))) {
            return true;
        }
    }

    return false;
}

function isPlainObject(value: unknown): value is JsonObject {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeParameterKey(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parameterMatches(param: McpToolDefinition['executionParameters'][number], aliases: string[]): boolean {
    const candidates = [param.argName, param.name, ...(param.aliases ?? [])].map(normalizeParameterKey);
    return aliases.some((alias) => candidates.includes(normalizeParameterKey(alias)));
}

function isAuthTokenParameter(param: McpToolDefinition['executionParameters'][number]): boolean {
    return parameterMatches(param, ['x_auth_token', 'X-Auth-Token', 'authToken']);
}

function isUserIdParameter(param: McpToolDefinition['executionParameters'][number]): boolean {
    return parameterMatches(param, ['x_user_id', 'X-User-Id', 'userId']);
}

function operationRequiresAuth(definition: McpToolDefinition): boolean {
    if (definition.securityRequirements.length > 0) {
        return true;
    }

    return definition.executionParameters.some((param) => isAuthTokenParameter(param) || isUserIdParameter(param));
}

function findLoginOperation(
    operationDefinitionMap: Map<string, McpToolDefinition>,
): [string, McpToolDefinition] | undefined {
    for (const entry of operationDefinitionMap.entries()) {
        const [operationName, definition] = entry;
        if (isLoginOperation(operationName, definition)) {
            return entry;
        }
    }

    return undefined;
}

function readOptionalString(value: unknown): string | undefined {
    if (typeof value !== 'string') {
        return undefined;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
}

function readEnvString(name: string): string | undefined {
    return readOptionalString(process.env[name]);
}

function isLoginOperation(operationName: string, definition: McpToolDefinition): boolean {
    const path = definition.pathTemplate.toLowerCase();
    return path === '/api/v1/login' || operationName === 'post-api-v1-login' || operationName.endsWith('-login');
}

function getLoginRequestBodyFromStepArguments(stepArguments: unknown): JsonObject | null {
    if (!isPlainObject(stepArguments)) {
        return null;
    }

    const requestBody = isPlainObject(stepArguments.requestBody) ? stepArguments.requestBody : null;
    if (!requestBody) {
        return null;
    }

    const resume = readOptionalString(requestBody.resume);
    if (resume) {
        return { resume };
    }

    const username = readOptionalString(requestBody.user) ?? readOptionalString(requestBody.username);
    const password = readOptionalString(requestBody.password);
    if (username && password) {
        return { user: username, password };
    }

    return null;
}

function getWorkflowLoginRequestBody(
    workflowInput: WorkflowRunInput,
    operationDefinitionMap?: Map<string, McpToolDefinition>,
): JsonObject | null {
    const resume = workflowInput.resume ?? readEnvString('ROCKETCHAT_RESUME_TOKEN');
    const username = workflowInput.username ?? readEnvString('ROCKETCHAT_USERNAME');
    const password = workflowInput.password ?? readEnvString('ROCKETCHAT_PASSWORD');

    if (resume) {
        return { resume };
    }

    if (username && password) {
        return { user: username, password };
    }

    if (operationDefinitionMap) {
        for (const step of workflowInput.steps) {
            const definition = operationDefinitionMap.get(step.operation);
            if (!definition || !isLoginOperation(step.operation, definition)) {
                continue;
            }

            const requestBody = getLoginRequestBodyFromStepArguments(step.arguments);
            if (requestBody) {
                return requestBody;
            }
        }
    }

    return null;
}

function injectWorkflowLoginArguments(
    args: JsonObject,
    workflowInput: WorkflowRunInput,
    operationName: string,
    definition: McpToolDefinition,
): JsonObject {
    if (!isLoginOperation(operationName, definition)) {
        return args;
    }

    const workflowLoginRequestBody = getWorkflowLoginRequestBody(workflowInput);
    if (!workflowLoginRequestBody) {
        return args;
    }

    const existingRequestBody = isPlainObject(args.requestBody) ? args.requestBody : {};
    const mergedRequestBody: JsonObject = { ...workflowLoginRequestBody, ...existingRequestBody };

    return {
        ...args,
        requestBody: mergedRequestBody,
    };
}

function getStringAtPath(value: unknown, path: string[]): string | undefined {
    let current: unknown = value;
    for (const part of path) {
        if (!isPlainObject(current)) {
            return undefined;
        }
        current = current[part];
    }

    return typeof current === 'string' && current.trim() !== '' ? current : undefined;
}

function extractLoginCredentials(data: unknown): { authToken: string; userId: string } | undefined {
    const candidatePaths: Array<{ authToken: string[]; userId: string[] }> = [
        { authToken: ['authToken'], userId: ['userId'] },
        { authToken: ['data', 'authToken'], userId: ['data', 'userId'] },
        { authToken: ['data', 'authToken'], userId: ['data', 'me', '_id'] },
    ];

    for (const candidate of candidatePaths) {
        const authToken = getStringAtPath(data, candidate.authToken);
        const userId = getStringAtPath(data, candidate.userId);
        if (authToken && userId) {
            return { authToken, userId };
        }
    }

    return undefined;
}

function resolveApiBaseUrl(workflowInput: WorkflowRunInput, defaultApiBaseUrl: string): string {
    return workflowInput.baseUrl ?? readEnvString('ROCKETCHAT_BASE_URL') ?? defaultApiBaseUrl;
}

function argumentHasConcreteValue(
    args: JsonObject,
    param: McpToolDefinition['executionParameters'][number],
): boolean {
    const keys = [param.argName, param.name, ...(param.aliases ?? [])];
    return keys.some((key) => {
        if (!Object.prototype.hasOwnProperty.call(args, key)) {
            return false;
        }

        const value = args[key];
        return value !== undefined && value !== null && value !== '';
    });
}

function injectAuthArguments(
    args: JsonObject,
    definition: McpToolDefinition,
    auth: { authToken: string; userId: string } | null,
): JsonObject {
    if (!auth || !operationRequiresAuth(definition)) {
        return args;
    }

    const nextArgs: JsonObject = { ...args };
    for (const param of definition.executionParameters) {
        if (isAuthTokenParameter(param) && !argumentHasConcreteValue(args, param)) {
            nextArgs[param.argName] = auth.authToken;
        }
        if (isUserIdParameter(param) && !argumentHasConcreteValue(args, param)) {
            nextArgs[param.argName] = auth.userId;
        }
    }

    return nextArgs;
}

async function resolveWorkflowAuth(
    workflowInput: WorkflowRunInput,
    operationHandlers: Record<string, OperationHandler>,
    operationDefinitionMap: Map<string, McpToolDefinition>,
    allSecuritySchemes: Record<string, any>,
    apiBaseUrl: string,
): Promise<{ authToken: string; userId: string } | null> {
    const requiresAuth = workflowInput.steps.some((step) => {
        const definition = operationDefinitionMap.get(step.operation);
        return definition ? operationRequiresAuth(definition) : false;
    });

    if (!requiresAuth) {
        return null;
    }

    const explicitAuthToken = workflowInput.authToken ?? readEnvString('ROCKETCHAT_AUTH_TOKEN');
    const explicitUserId = workflowInput.userId ?? readEnvString('ROCKETCHAT_USER_ID');

    if ((explicitAuthToken && !explicitUserId) || (!explicitAuthToken && explicitUserId)) {
        throw new WorkflowAuthenticationError(
            'Authenticated workflow requires both authToken and userId when using token-based authentication.',
        );
    }

    if (explicitAuthToken && explicitUserId) {
        return { authToken: explicitAuthToken, userId: explicitUserId };
    }

    const loginOperation = findLoginOperation(operationDefinitionMap);
    if (!loginOperation) {
        throw new WorkflowAuthenticationError(
            'Authenticated workflow requires login bootstrap, but no /api/v1/login operation is available in this generated server.',
        );
    }

    const [loginOperationName, loginDefinition] = loginOperation;
    const loginHandler = operationHandlers[loginOperationName];
    if (!loginHandler) {
        throw new WorkflowAuthenticationError(
            `Missing operation handler for authentication bootstrap operation '${loginOperationName}'.`,
            loginOperationName,
        );
    }

    const workflowLoginRequestBody = getWorkflowLoginRequestBody(workflowInput, operationDefinitionMap);
    const loginArgs = workflowLoginRequestBody ? { requestBody: workflowLoginRequestBody } : null;

    if (!loginArgs) {
        throw new WorkflowAuthenticationError(
            'Authenticated workflow requires authToken/userId, resume, or username/password before execution can begin.',
            loginOperationName,
        );
    }

    try {
        const loginResult = await loginHandler(loginArgs, allSecuritySchemes, apiBaseUrl);
        const credentials = extractLoginCredentials(loginResult.data);
        if (!credentials) {
            throw new WorkflowAuthenticationError(
                'Login succeeded but the response did not include authToken and userId.',
                loginOperationName,
            );
        }

        return credentials;
    } catch (error: unknown) {
        if (error instanceof WorkflowAuthenticationError) {
            throw error;
        }
        if (error instanceof OperationValidationError) {
            throw new WorkflowAuthenticationError(error.message, loginOperationName);
        }
        if (axios.isAxiosError(error)) {
            throw new WorkflowAuthenticationError(formatApiError(error), loginOperationName);
        }
        if (error instanceof Error) {
            throw new WorkflowAuthenticationError(error.message, loginOperationName);
        }

        throw new WorkflowAuthenticationError(String(error), loginOperationName);
    }
}

export async function executeOperationDefinition(
    toolName: string,
    definition: McpToolDefinition,
    toolArgs: JsonObject,
    _allSecuritySchemes: Record<string, any>,
    apiBaseUrl: string
): Promise<OperationExecutionResult> {
    let validatedArgs: JsonObject;
    try {
        const zodSchema = getZodSchemaFromJsonSchema(definition.inputSchema, toolName);
        const rawArgs = (typeof toolArgs === 'object' && toolArgs !== null && !Array.isArray(toolArgs)) ? toolArgs : {};
        const argsToParse = normalizeOperationArguments(rawArgs, definition);
        const requestBodySchema = getRequestBodySchema(definition);
        if (
            definition.requestBodyContentType &&
            requestBodySchema &&
            schemaHasRequiredFields(requestBodySchema) &&
            typeof argsToParse.requestBody === 'undefined'
        ) {
            throw new OperationValidationError(
                `Invalid arguments for operation '${toolName}': requestBody (invalid_type): Required`
            );
        }
        validatedArgs = zodSchema.parse(argsToParse);
    } catch (error: unknown) {
        if (error instanceof ZodError) {
            const validationErrorMessage = `Invalid arguments for operation '${toolName}': ${error.errors.map(e => `${e.path.join('.')} (${e.code}): ${e.message}`).join(', ')}`;
            throw new OperationValidationError(validationErrorMessage);
        }
        if (error instanceof OperationValidationError) {
            throw error;
        }
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new OperationValidationError(`Internal error during validation setup: ${errorMessage}`);
    }

    let urlPath = definition.pathTemplate;
    const queryParams: Record<string, any> = {};
    const headers: Record<string, string> = { 'Accept': 'application/json' };
    let requestBodyData: any = undefined;

    definition.executionParameters.forEach((param) => {
        const value = validatedArgs[param.argName];
        if (typeof value !== 'undefined' && value !== null) {
            if (param.in === 'path') {
                urlPath = urlPath.replace(`{${param.name}}`, encodeURIComponent(String(value)));
            } else if (param.in === 'query') {
                queryParams[param.name] = value;
            } else if (param.in === 'header') {
                headers[param.name.toLowerCase()] = String(value);
            }
        }
    });

    if (urlPath.includes('{')) {
        throw new Error(`Failed to resolve path parameters: ${urlPath}`);
    }

    const requestUrl = apiBaseUrl ? `${apiBaseUrl}${urlPath}` : urlPath;

    if (definition.requestBodyContentType && typeof validatedArgs['requestBody'] !== 'undefined') {
        requestBodyData = validatedArgs['requestBody'];
        headers['content-type'] = definition.requestBodyContentType;
    }

    const config: AxiosRequestConfig = {
        method: definition.method.toUpperCase(),
        url: requestUrl,
        params: queryParams,
        headers,
        ...(requestBodyData !== undefined && { data: requestBodyData }),
    };

    console.error(`Executing operation "${toolName}": ${config.method} ${config.url}`);

    const response = await axios(config);
    const normalizedHeaders =
        typeof (response.headers as any)?.toJSON === 'function'
            ? (response.headers as any).toJSON()
            : (response.headers as Record<string, string | string[] | undefined>);

    return {
        status: response.status,
        headers: normalizedHeaders,
        data: response.data,
    };
}


export interface WorkflowStepInput {
    id: string;
    operation: string;
    arguments?: JsonObject;
}

export interface WorkflowRunInput {
    steps: WorkflowStepInput[];
    baseUrl?: string;
    username?: string;
    password?: string;
    resume?: string;
    authToken?: string;
    userId?: string;
}

export interface WorkflowStepResult extends OperationExecutionResult {
    id: string;
    operation: string;
}

export interface WorkflowFailure {
    id: string | null;
    operation: string | null;
    phase: 'workflow' | 'resolution' | 'validation' | 'execution' | 'authentication';
    error: string;
}

export interface WorkflowRunResult {
    completedSteps: string[];
    failedStep: WorkflowFailure | null;
    resultsByStepId: Record<string, WorkflowStepResult>;
}

export type OperationHandler = (
    toolArgs: JsonObject,
    securitySchemes: Record<string, any>,
    apiBaseUrl: string
) => Promise<OperationExecutionResult>;

function validateWorkflowRunInput(
    input: unknown,
    operationDefinitionMap: Map<string, McpToolDefinition>
): WorkflowRunInput {
    if (!isPlainObject(input)) {
        throw new Error('Workflow input must be an object.');
    }

    const rawSteps = input.steps;
    if (!Array.isArray(rawSteps) || rawSteps.length === 0) {
        throw new Error('Workflow input must include a non-empty steps array.');
    }

    const seenIds = new Set<string>();
    const steps = rawSteps.map((step, index) => {
        if (!isPlainObject(step)) {
            throw new Error(`Step at index ${index} must be an object.`);
        }

        if (typeof step.id !== 'string' || step.id.trim() === '') {
            throw new Error(`Step at index ${index} must include a non-empty string id.`);
        }

        if (seenIds.has(step.id)) {
            throw new Error(`Duplicate step id '${step.id}'.`);
        }
        seenIds.add(step.id);

        if (typeof step.operation !== 'string' || step.operation.trim() === '') {
            throw new Error(`Step '${step.id}' must include a non-empty string operation.`);
        }

        if (!operationDefinitionMap.has(step.operation)) {
            throw new Error(`Unknown operation '${step.operation}' for step '${step.id}'.`);
        }

        if (typeof step.arguments !== 'undefined' && !isPlainObject(step.arguments)) {
            throw new Error(`Step '${step.id}' arguments must be an object when provided.`);
        }

        return {
            id: step.id,
            operation: step.operation,
            arguments: step.arguments ?? {},
        };
    });

    const workflowInput: WorkflowRunInput = { steps };
    for (const fieldName of ['baseUrl', 'username', 'password', 'resume', 'authToken', 'userId'] as const) {
        const value = readOptionalString(input[fieldName]);
        if (value) {
            workflowInput[fieldName] = value;
        }
    }

    return workflowInput;
}

function getReferenceValue(
    resultsByStepId: Record<string, WorkflowStepResult>,
    ref: string
): unknown {
    const pathParts = ref.split('.');
    const stepId = pathParts.shift();
    if (!stepId) {
        throw new Error(`Invalid reference '${ref}'. Expected '<stepId>.<path>'.`);
    }

    const stepResult = resultsByStepId[stepId];
    if (!stepResult) {
        throw new Error(`Reference '${ref}' points to unknown or incomplete step '${stepId}'.`);
    }

    let current: unknown = stepResult;
    for (const part of pathParts) {
        if (Array.isArray(current)) {
            const index = Number(part);
            if (!Number.isInteger(index) || index < 0 || index >= current.length) {
                throw new Error(`Reference '${ref}' contains invalid array index '${part}'.`);
            }
            current = current[index];
            continue;
        }

        if (!isPlainObject(current)) {
            throw new Error(`Reference '${ref}' cannot access '${part}' on a non-object value.`);
        }

        if (!(part in current)) {
            throw new Error(`Reference '${ref}' could not find property '${part}'.`);
        }

        current = current[part];
    }

    return current;
}

function resolveReferences(
    value: unknown,
    resultsByStepId: Record<string, WorkflowStepResult>
): unknown {
    if (Array.isArray(value)) {
        return value.map((item) => resolveReferences(item, resultsByStepId));
    }

    if (!isPlainObject(value)) {
        return value;
    }

    const keys = Object.keys(value);
    if (keys.length === 1 && keys[0] === '$from') {
        const ref = value['$from'];
        if (typeof ref !== 'string' || ref.trim() === '') {
            throw new Error('Reference objects must use a non-empty string $from value.');
        }
        return getReferenceValue(resultsByStepId, ref);
    }

    const resolvedEntries = Object.entries(value).map(([key, entryValue]) => [
        key,
        resolveReferences(entryValue, resultsByStepId),
    ]);

    return Object.fromEntries(resolvedEntries);
}

function buildFailure(
    id: string | null,
    operation: string | null,
    phase: WorkflowFailure['phase'],
    error: string
): WorkflowFailure {
    return { id, operation, phase, error };
}

export async function runWorkflow(
    input: unknown,
    operationHandlers: Record<string, OperationHandler>,
    operationDefinitionMap: Map<string, McpToolDefinition>,
    allSecuritySchemes: Record<string, any>,
    apiBaseUrl: string
): Promise<WorkflowRunResult> {
    const completedSteps: string[] = [];
    const resultsByStepId: Record<string, WorkflowStepResult> = {};

    let workflowInput: WorkflowRunInput;
    try {
        workflowInput = validateWorkflowRunInput(input, operationDefinitionMap);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
            completedSteps,
            failedStep: buildFailure(null, null, 'workflow', message),
            resultsByStepId,
        };
    }

    const effectiveApiBaseUrl = resolveApiBaseUrl(workflowInput, apiBaseUrl);

    let workflowAuth: { authToken: string; userId: string } | null = null;
    try {
        workflowAuth = await resolveWorkflowAuth(
            workflowInput,
            operationHandlers,
            operationDefinitionMap,
            allSecuritySchemes,
            effectiveApiBaseUrl,
        );
    } catch (error: unknown) {
        if (error instanceof WorkflowAuthenticationError) {
            return {
                completedSteps,
                failedStep: buildFailure(null, error.operation, 'authentication', error.message),
                resultsByStepId,
            };
        }

        const message = error instanceof Error ? error.message : String(error);
        return {
            completedSteps,
            failedStep: buildFailure(null, null, 'authentication', message),
            resultsByStepId,
        };
    }

    for (const step of workflowInput.steps) {
        const handler = operationHandlers[step.operation];
        const definition = operationDefinitionMap.get(step.operation);
        if (!handler || !definition) {
            return {
                completedSteps,
                failedStep: buildFailure(step.id, step.operation, 'workflow', `Unknown operation '${step.operation}'.`),
                resultsByStepId,
            };
        }

        let resolvedArgs: JsonObject;
        try {
            const resolved = resolveReferences(step.arguments ?? {}, resultsByStepId);
            resolvedArgs = isPlainObject(resolved) ? resolved : {};
            resolvedArgs = injectWorkflowLoginArguments(resolvedArgs, workflowInput, step.operation, definition);
            resolvedArgs = injectAuthArguments(resolvedArgs, definition, workflowAuth);
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            return {
                completedSteps,
                failedStep: buildFailure(step.id, step.operation, 'resolution', message),
                resultsByStepId,
            };
        }

        try {
            const operationResult = await handler(resolvedArgs, allSecuritySchemes, effectiveApiBaseUrl);
            resultsByStepId[step.id] = {
                id: step.id,
                operation: step.operation,
                ...operationResult,
            };
            completedSteps.push(step.id);
        } catch (error: unknown) {
            let phase: WorkflowFailure['phase'] = 'execution';
            let message: string;
            if (error instanceof OperationValidationError) {
                phase = 'validation';
                message = error.message;
            } else if (error instanceof WorkflowAuthenticationError) {
                phase = 'authentication';
                message = error.message;
            } else if (axios.isAxiosError(error)) {
                message = formatApiError(error);
            } else if (error instanceof Error) {
                message = error.message;
            } else {
                message = String(error);
            }

            return {
                completedSteps,
                failedStep: buildFailure(step.id, step.operation, phase, message),
                resultsByStepId,
            };
        }
    }

    return {
        completedSteps,
        failedStep: null,
        resultsByStepId,
    };
}
