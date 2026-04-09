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
    requestBodyContentType?: string;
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

export function formatApiError(error: AxiosError): string {
    let message = 'API request failed.';
    if (error.response) {
        message = `API Error: Status ${error.response.status} (${error.response.statusText || 'Status text not available'}). `;
        const responseData = error.response.data;
        const maxLen = 200;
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

    if (
        definition.requestBodyContentType &&
        typeof normalizedArgs.requestBody === 'undefined'
    ) {
        const flatRequestBodyEntries = Object.entries(normalizedArgs).filter(
            ([key, value]) => !reservedKeys.has(key) && typeof value !== 'undefined'
        );

        if (flatRequestBodyEntries.length > 0) {
            normalizedArgs.requestBody = Object.fromEntries(flatRequestBodyEntries);

            for (const [key] of flatRequestBodyEntries) {
                delete normalizedArgs[key];
            }
        }
    }

    return normalizedArgs;
}


export interface TokenCacheEntry {
    token: string;
    expiresAt: number;
}

declare global {
    var __oauthTokenCache: Record<string, TokenCacheEntry> | undefined;
}

export async function acquireOAuth2Token(schemeName: string, scheme: any): Promise<string | null | undefined> {
    try {
        const clientId = process.env[`OAUTH_CLIENT_ID_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
        const clientSecret = process.env[`OAUTH_CLIENT_SECRET_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
        const scopes = process.env[`OAUTH_SCOPES_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];

        if (!clientId || !clientSecret) {
            console.error(`Missing client credentials for OAuth2 scheme '${schemeName}'`);
            return null;
        }

        if (typeof global.__oauthTokenCache === 'undefined') {
            global.__oauthTokenCache = {};
        }

        const cacheKey = `${schemeName}_${clientId}`;
        const cachedToken = global.__oauthTokenCache[cacheKey];
        const now = Date.now();

        if (cachedToken && cachedToken.expiresAt > now) {
            return cachedToken.token;
        }

        let tokenUrl = '';
        if (scheme.flows?.clientCredentials?.tokenUrl) {
            tokenUrl = scheme.flows.clientCredentials.tokenUrl;
        } else if (scheme.flows?.password?.tokenUrl) {
            tokenUrl = scheme.flows.password.tokenUrl;
        } else {
            console.error(`No supported OAuth2 flow found for '${schemeName}'`);
            return null;
        }

        const formData = new URLSearchParams();
        formData.append('grant_type', 'client_credentials');
        if (scopes) {
            formData.append('scope', scopes);
        }

        const response = await axios({
            method: 'POST',
            url: tokenUrl,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`
            },
            data: formData.toString()
        });

        if (response.data?.access_token) {
            const token = response.data.access_token;
            const expiresIn = response.data.expires_in || 3600;
            global.__oauthTokenCache[cacheKey] = {
                token,
                expiresAt: now + (expiresIn * 1000) - 60000
            };
            return token;
        }

        console.error(`Failed to acquire OAuth2 token for '${schemeName}': No access_token in response`);
        return null;
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Error acquiring OAuth2 token for '${schemeName}':`, errorMessage);
        return null;
    }
}


export async function executeOperationDefinition(
    toolName: string,
    definition: McpToolDefinition,
    toolArgs: JsonObject,
    allSecuritySchemes: Record<string, any>,
    apiBaseUrl: string
): Promise<OperationExecutionResult> {
    let validatedArgs: JsonObject;
    try {
        const zodSchema = getZodSchemaFromJsonSchema(definition.inputSchema, toolName);
        const rawArgs = (typeof toolArgs === 'object' && toolArgs !== null && !Array.isArray(toolArgs)) ? toolArgs : {};
        const argsToParse = normalizeOperationArguments(rawArgs, definition);
        validatedArgs = zodSchema.parse(argsToParse);
    } catch (error: unknown) {
        if (error instanceof ZodError) {
            const validationErrorMessage = `Invalid arguments for operation '${toolName}': ${error.errors.map(e => `${e.path.join('.')} (${e.code}): ${e.message}`).join(', ')}`;
            throw new OperationValidationError(validationErrorMessage);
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


    const appliedSecurity = definition.securityRequirements?.find(req => {
        return Object.entries(req).every(([schemeName]) => {
            const scheme = allSecuritySchemes[schemeName];
            if (!scheme) return false;

            if (scheme.type === 'apiKey') {
                return !!process.env[`API_KEY_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
            }

            if (scheme.type === 'http') {
                if (scheme.scheme?.toLowerCase() === 'bearer') {
                    return !!process.env[`BEARER_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                }
                if (scheme.scheme?.toLowerCase() === 'basic') {
                    return !!process.env[`BASIC_USERNAME_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`] &&
                           !!process.env[`BASIC_PASSWORD_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                }
            }

            if (scheme.type === 'oauth2') {
                if (process.env[`OAUTH_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`]) {
                    return true;
                }
                if (process.env[`OAUTH_CLIENT_ID_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`] &&
                    process.env[`OAUTH_CLIENT_SECRET_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`]) {
                    return !!(scheme.flows?.clientCredentials || scheme.flows?.password);
                }
                return false;
            }

            if (scheme.type === 'openIdConnect') {
                return !!process.env[`OPENID_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
            }

            return false;
        });
    });

    if (appliedSecurity) {
        for (const [schemeName, scopesArray] of Object.entries(appliedSecurity)) {
            const scheme = allSecuritySchemes[schemeName];

            if (scheme?.type === 'apiKey') {
                const apiKey = process.env[`API_KEY_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                if (apiKey) {
                    if (scheme.in === 'header') {
                        headers[scheme.name.toLowerCase()] = apiKey;
                    } else if (scheme.in === 'query') {
                        queryParams[scheme.name] = apiKey;
                    } else if (scheme.in === 'cookie') {
                        headers['cookie'] = `${scheme.name}=${apiKey}${headers['cookie'] ? `; ${headers['cookie']}` : ''}`;
                    }
                }
            } else if (scheme?.type === 'http') {
                if (scheme.scheme?.toLowerCase() === 'bearer') {
                    const token = process.env[`BEARER_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                    if (token) {
                        headers['authorization'] = `Bearer ${token}`;
                    }
                } else if (scheme.scheme?.toLowerCase() === 'basic') {
                    const username = process.env[`BASIC_USERNAME_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                    const password = process.env[`BASIC_PASSWORD_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                    if (username && password) {
                        headers['authorization'] = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
                    }
                }
            } else if (scheme?.type === 'oauth2') {
                let token = process.env[`OAUTH_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                if (!token && (scheme.flows?.clientCredentials || scheme.flows?.password)) {
                    token = (await acquireOAuth2Token(schemeName, scheme)) ?? '';
                }
                if (token) {
                    headers['authorization'] = `Bearer ${token}`;
                    const scopes = scopesArray as string[];
                    if (scopes.length > 0) {
                        console.error(`Requested scopes for '${schemeName}': ${scopes.join(', ')}`);
                    }
                }
            } else if (scheme?.type === 'openIdConnect') {
                const token = process.env[`OPENID_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                if (token) {
                    headers['authorization'] = `Bearer ${token}`;
                }
            }
        }
    } else if (definition.securityRequirements?.length > 0) {
        const securityRequirementsString = definition.securityRequirements
            .map(req => {
                const parts = Object.entries(req)
                    .map(([name, scopesArray]) => {
                        const scopes = scopesArray as string[];
                        if (scopes.length === 0) return name;
                        return `${name} (scopes: ${scopes.join(', ')})`;
                    })
                    .join(' AND ');
                return `[${parts}]`;
            })
            .join(' OR ');
        console.warn(`Operation '${toolName}' requires security: ${securityRequirementsString}, but no suitable credentials found.`);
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
}

export interface WorkflowStepResult extends OperationExecutionResult {
    id: string;
    operation: string;
}

export interface WorkflowFailure {
    id: string | null;
    operation: string | null;
    phase: 'workflow' | 'resolution' | 'validation' | 'execution';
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

function isPlainObject(value: unknown): value is JsonObject {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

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

    return { steps };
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

    for (const step of workflowInput.steps) {
        const handler = operationHandlers[step.operation];
        if (!handler) {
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
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            return {
                completedSteps,
                failedStep: buildFailure(step.id, step.operation, 'resolution', message),
                resultsByStepId,
            };
        }

        try {
            const operationResult = await handler(resolvedArgs, allSecuritySchemes, apiBaseUrl);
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
