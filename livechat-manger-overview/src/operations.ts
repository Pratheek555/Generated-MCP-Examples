import {
  type JsonObject,
  type McpToolDefinition,
  type OperationExecutionResult,
  type OperationHandler,
  executeOperationDefinition
} from "./workflow-runtime.js";

export const operationDefinitionMap: Map<string, McpToolDefinition> = new Map([

  ["get-api-v1-livechat-rooms", {
    name: "get-api-v1-livechat-rooms",
    description: `Retrieves a list of Omnichannel rooms. You can use the available query parameters to filter the response.
At least one of the following permissions is required:
* \`view-livechat-rooms\`
* \`view-l-room\`

### Changelog
| Version      | Description |
| ---------------- | ------------|
|7.0.0             | Remove support of filtering by agent's username |
|2.4.0             | Added support to the parameter \`roomName\`|
|2.0.0             | Added       |`,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"agents":{"type":"array","items":{"type":"string"},"description":"A list of agent IDs."},"department_id":{"type":"string","description":"Maps to query parameter \"departmentId\" in the upstream API request. The department ID. You can also enter multiple IDs as an array of string values."},"open":{"type":"boolean","description":"If it should filter by open/closed rooms."},"created_at":{"type":"string","description":"Maps to query parameter \"createdAt\" in the upstream API request. An object representing when the room was created (can also be filtered only with `start` or `end`)."},"closed_at":{"type":"string","description":"Maps to query parameter \"closedAt\" in the upstream API request. An object representing when the room was closed (can also be filtered only with `start` or `end`)."},"tags":{"type":"string","description":"A list of tags."},"custom_fields":{"type":"string","description":"Maps to query parameter \"customFields\" in the upstream API request. An object with custom fields to be filtered (previously created and populated at custom fields endpoints)"},"room_name":{"type":"string","description":"Maps to query parameter \"roomName\" in the upstream API request. The room's name."},"onhold":{"type":"boolean","description":"Whether you want to include rooms that are on hold or not."},"queued":{"type":"string","description":"Whether you want to include queued rooms or not."},"units":{"type":"array","items":{"type":"string"},"description":"Enter the unit IDs you want to include as an array of string values."},"offset":{"type":"number","description":"Number of items to \"skip\" in the query, i.e. requests return count items, skipping the first offset items. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"count":{"type":"number","description":"The number of items to return. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"sort":{"format":"object","description":"List of fields to order by, and in which direction. JSON object, with properties listed in desired order, with values of 1 for ascending, or -1 for descending. For example, sort = `{\"value\": -1, \"_id\": 1}`. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"fields":{"description":"This parameter accepts a JSON object with properties that have a value of 1 or 0 to include or exclude them in the response. For example, to only retrieve the usernames of users: fields = `{\"username\": 1}`. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#query-and-fields) to learn more."}},"required":["x_auth_token","x_user_id"]},
    method: "get",
    pathTemplate: "/api/v1/livechat/rooms",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]},{"name":"agents","in":"query","argName":"agents"},{"name":"departmentId","in":"query","argName":"department_id","aliases":["departmentId","departmentid"]},{"name":"open","in":"query","argName":"open"},{"name":"createdAt","in":"query","argName":"created_at","aliases":["createdAt","createdat"]},{"name":"closedAt","in":"query","argName":"closed_at","aliases":["closedAt","closedat"]},{"name":"tags","in":"query","argName":"tags"},{"name":"customFields","in":"query","argName":"custom_fields","aliases":["customFields","customfields"]},{"name":"roomName","in":"query","argName":"room_name","aliases":["roomName","roomname"]},{"name":"onhold","in":"query","argName":"onhold"},{"name":"queued","in":"query","argName":"queued"},{"name":"units","in":"query","argName":"units"},{"name":"offset","in":"query","argName":"offset"},{"name":"count","in":"query","argName":"count"},{"name":"sort","in":"query","argName":"sort"},{"name":"fields","in":"query","argName":"fields"}],
    requestBodyContentType: undefined,
    securityRequirements: []
  }],
  ["get-api-v1-livechat-analytics-dashboards-charts-agents-status", {
    name: "get-api-v1-livechat-analytics-dashboards-charts-agents-status",
    description: `Retrieves the number of agents for each status.
Permission required: \`view-livechat-manager\``,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"department_id":{"type":"string","description":"Maps to query parameter \"departmentId\" in the upstream API request. The department ID. "}},"required":["x_auth_token","x_user_id"]},
    method: "get",
    pathTemplate: "/api/v1/livechat/analytics/dashboards/charts/agents-status",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]},{"name":"departmentId","in":"query","argName":"department_id","aliases":["departmentId","departmentid"]}],
    requestBodyContentType: undefined,
    securityRequirements: []
  }],
]);

export async function operation_get_api_v1_livechat_rooms(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("get-api-v1-livechat-rooms");
  if (!definition) {
    throw new Error("Missing operation definition for get-api-v1-livechat-rooms");
  }

  return executeOperationDefinition("get-api-v1-livechat-rooms", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export async function operation_get_api_v1_livechat_analytics_dashboards_charts_agents_status(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("get-api-v1-livechat-analytics-dashboards-charts-agents-status");
  if (!definition) {
    throw new Error("Missing operation definition for get-api-v1-livechat-analytics-dashboards-charts-agents-status");
  }

  return executeOperationDefinition("get-api-v1-livechat-analytics-dashboards-charts-agents-status", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export async function operation_post_api_v1_login(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("post-api-v1-login");
  if (!definition) {
    throw new Error("Missing operation definition for post-api-v1-login");
  }

  return executeOperationDefinition("post-api-v1-login", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export const operationHandlers: Record<string, OperationHandler> = {
  "get-api-v1-livechat-rooms": operation_get_api_v1_livechat_rooms,
  "get-api-v1-livechat-analytics-dashboards-charts-agents-status": operation_get_api_v1_livechat_analytics_dashboards_charts_agents_status,
  "post-api-v1-login": operation_post_api_v1_login,
};

