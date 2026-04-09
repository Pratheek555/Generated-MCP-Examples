import {
  type JsonObject,
  type McpToolDefinition,
  type OperationExecutionResult,
  type OperationHandler,
  executeOperationDefinition
} from "./workflow-runtime.js";

export const operationDefinitionMap: Map<string, McpToolDefinition> = new Map([

  ["post-api-v1-groups_create", {
    name: "post-api-v1-groups_create",
    description: `Create a new private channel, optionally including specified users. Refer to the <a href='https://docs.rocket.chat/docs/channels' target='_blank'>Channels</a> documents for information on the available room options.

The following permissions are required:
* \`create-p\`: This permission is required to create a private channel.
* \`create-team-group\`: This permission is required if you want to create a private channel from an existing team.

### Changelog
| Version | Description               |
| ------- | ------------------------- |
| 6.4.1   | Added \`excludeSelf\` param |
| 0.35.0  | Added                     |`,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"requestBody":{"type":"object","properties":{"name":{"type":"string","description":"The name of the new private group."},"readOnly":{"type":"boolean","description":"Set if the private channel is read-only or not. The default value is false."},"members":{"type":"array","description":"The users to add to the private channel when it is created.","items":{"type":"string"}},"excludeSelf":{"type":"boolean","description":"If set to true, the user calling the endpoint is not added as a member of the private channel. The default value is false."},"customFields":{"type":"object","description":"You add custom fields for private rooms using this parameter. Enter the key and value that you want to associate with this room. For example, `{ \"company\": \"sell-and-more\" }`. The custom fields are not displayed in the workspace UI."},"extraData":{"type":"object","description":"Enter the following details for the object:\n\nNote: For more information, see <a href=\"https://docs.rocket.chat/docs/channels\" target=\"_blank\">Channels</a>.","properties":{"broadcast":{"type":"boolean","description":"Whether the group should be a broadcast group. False by default."},"encrypted":{"type":"boolean","description":"Whether the group should be encrypted. False by default."},"teamId":{"type":"string","description":"Enter the team ID for which you want to create a group. You will get an error if the team does not exist."}}}},"required":["name"],"description":"The JSON request body."}},"required":["x_auth_token","x_user_id"]},
    method: "post",
    pathTemplate: "/api/v1/groups.create",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]}],
    requestBodyContentType: "application/json",
    securityRequirements: []
  }],
  ["get-api-v1-groups_history", {
    name: "get-api-v1-groups_history",
    description: `Retrieves the messages from a private channel you belong to.

### Changelog
| Version | Description             |
| ------- | ----------------------- |
| 0.75.0  | Added \`offset\` property |
| 0.48.0  | Added                   |`,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"room_id":{"type":"string","description":"Maps to query parameter \"roomId\" in the upstream API request. The room ID."},"latest":{"type":"string","description":"The end of the time range of messages to retrieve. The default value is the current date and time."},"oldest":{"type":"string","description":"The start of the time range to retrieve messages."},"inclusive":{"type":"boolean","description":"Whether messages sent on the latest and oldest dates should be included. The default value is false."},"unreads":{"type":"boolean","description":"Whether unread messages should be included in the response. The default value is false."},"offset":{"type":"number","description":"Number of items to \"skip\" in the query, i.e. requests return count items, skipping the first offset items. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"count":{"type":"number","description":"The number of items to return.  Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."}},"required":["x_auth_token","x_user_id","room_id"]},
    method: "get",
    pathTemplate: "/api/v1/groups.history",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]},{"name":"roomId","in":"query","argName":"room_id","aliases":["roomId","roomid"]},{"name":"latest","in":"query","argName":"latest"},{"name":"oldest","in":"query","argName":"oldest"},{"name":"inclusive","in":"query","argName":"inclusive"},{"name":"unreads","in":"query","argName":"unreads"},{"name":"offset","in":"query","argName":"offset"},{"name":"count","in":"query","argName":"count"}],
    requestBodyContentType: undefined,
    securityRequirements: []
  }],
  ["get-api-v1-groups_members", {
    name: "get-api-v1-groups_members",
    description: `Lists the members of a private group. 

Permission required if the room is broadcast.: \`view-broadcast-member-list\`

### Changelog
| Version | Description |
| ------- | ----------- |
| 0.59.0  | Added       |`,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"room_id":{"type":"string","description":"Maps to query parameter \"roomId\" in the upstream API request. The room ID. It is required if the `roomName` is not provided."},"room_name":{"type":"string","description":"Maps to query parameter \"roomName\" in the upstream API request. The room name.  It is required if the `roomId` is not provided."},"sort":{"description":"List of fields to order by, and in which direction. This is a JSON object, with properties listed in desired order, with values of 1 for ascending, or -1 for descending. For example, `{ \"value\": -1, \"_id\": 1 }`. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"count":{"type":"number","description":"The number of items to return.  Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"offset":{"type":"number","description":"Number of items to \"skip\" in the query, i.e. requests return count items, skipping the first offset items. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"status":{"type":"array","items":{"type":"string"},"description":"The user's status (search filter)."},"filter":{"type":"string","description":"Extra search filters to be applied to the fields defined in the `Accounts_SearchFields` setting."}},"required":["x_auth_token","x_user_id"]},
    method: "get",
    pathTemplate: "/api/v1/groups.members",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]},{"name":"roomId","in":"query","argName":"room_id","aliases":["roomId","roomid"]},{"name":"roomName","in":"query","argName":"room_name","aliases":["roomName","roomname"]},{"name":"sort","in":"query","argName":"sort"},{"name":"count","in":"query","argName":"count"},{"name":"offset","in":"query","argName":"offset"},{"name":"status","in":"query","argName":"status"},{"name":"filter","in":"query","argName":"filter"}],
    requestBodyContentType: undefined,
    securityRequirements: []
  }],
  ["post-api-v1-chat_postMessage", {
    name: "post-api-v1-chat_postMessage",
    description: `Send messages to channels or users on your workspace.

**Note**: You can only send alias and avatar properties if your user has the \`message-impersonate permission\`. We implemented this rule to avoid users impersonating other users. By default, only the bot role has this permission, but that can be changed in **Manage** -> **Permissions** -> **message-impersonate**. 

### Change Log
| Version | Description |
| ------- |---------------------------------------------------------------------------- |
| 6.8.0   | Allow custom fields in messages                                              | 
| 2.4.1   | Document existing method to post reply/threaded messages                     |
| 2.4.0   | Added validation on user's identity                                          |
| 0.49.0  | The \`channel\` can now be a room's id.                                        |
| 0.48.0  | Information about the sent message is now returned.                          |
| 0.17.0  | Messages aren't always processed as from BOT and urls are parsed by default. |
| 0.14.0  | Internally using \`processWebhookMessage\` which enabled more features.        |
| 0.13.0  | Added                                                                        |`,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"requestBody":{"oneOf":[{"type":"object","required":["roomId"],"properties":{"alias":{"type":"string","description":"This will cause the message's name to appear as the given alias, but your username will still be displayed."},"avatar":{"type":"string","description":"If provided, the avatar will be displayed as the provided image URL."},"emoji":{"type":"string","description":"If provided, the avatar will be displayed as an emoji.","example":":smile:"},"roomId":{"type":"string","description":"The room ID or an array of room IDs where the message is to be sent. You can use channel name or username. The channel name must have the `#` prefix. `@` refers to username.","example":"#general"},"text":{"type":"string","description":"The message text to send, it is optional because of attachments."},"parseUrls":{"type":"boolean","description":"Set `parseUrls` to `false` to prevent Rocket.Chat from generating link previews when the message in `text` contains a URL."},"attachments":{"type":"array","items":{"type":"object","properties":{"audio_url":{"type":"string","description":"Audio file to attach. See the <a href='https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio'>HTML audio element</a> for information."},"author_icon":{"type":"string","description":"Displays a tiny icon to the left of the author's name."},"author_link":{"type":"string","description":"Providing this makes the author's name clickable and points to the provided link."},"author_name":{"type":"string","description":"Name of the author."},"collapsed":{"type":"boolean","description":"Causes the image, audio, and video sections to be displayed as collapsed when set to true."},"color":{"type":"string","description":"See <a href='https://developer.mozilla.org/en-US/docs/Web/CSS/background-color'>background-css</a> for the supported colors.'"},"fields":{"type":"array","items":{"type":"object","properties":{"short":{"type":"boolean","description":"Whether this field should be a short field."},"title":{"type":"string","description":"The title of this field."},"value":{"type":"string","description":"The value of this field, displayed underneath the title value."}},"required":["title","value"]}},"image_url":{"type":"string","description":"The image to display, will be big and easy to see."},"message_link":{"type":"string","description":"Only applicable if the `ts` field is provided, as it makes the time clickable to this link."},"text":{"type":"string","description":"The text to display for this attachment, it is different than the message's text."},"thumb_url":{"type":"string","description":"An image that displays to the left of the text, looks better when this is relatively small."},"title":{"type":"string","description":"Title to display for this attachment, displays under the author."},"title_link":{"type":"string","description":"Providing this makes the title clickable, pointing to this link."},"title_link_download":{"type":"boolean","description":"When this is true, a download icon appears and clicking this saves the link to file."},"ts":{"type":"string","description":"Displays the time next to the text portion."},"video_url":{"type":"string","description":"Video file to attach. See the <a href='https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video'>HTML video element</a> for information."}}}},"tmid":{"type":"string","description":"The message ID of the original message to reply to or to create a thread on."},"customFields":{"type":"object","description":"You can add custom fields for messages. For example, set priorities for messages.\n\nYou must enable this option and define the validation in the workspace settings. See the <a href=\"https://docs.rocket.chat/docs/message\" target=\"_blank\">Message</a> settings for further information.","example":{"priority":"high"}}}},{"type":"object","required":["channel"],"properties":{"alias":{"type":"string","description":"This will cause the message's name to appear as the given alias, but your username will still be displayed."},"avatar":{"type":"string","description":"If provided, the avatar will be displayed as the provided image URL."},"channel":{"type":"string","description":"The channel ID or an array of channel IDs where the message is to be sent. You can use channel name or username. The channel name must have the `#` prefix. `@` refers to username.","example":"#test-room"},"emoji":{"type":"string","description":"If provided, the avatar will be displayed as an emoji.","example":":smile:"},"text":{"type":"string","description":"The message text to send, it is optional because of attachments."},"parseUrls":{"type":"boolean","description":"Set `parseUrls` to `false` to prevent Rocket.Chat from generating link previews when the message in `text` contains a URL."},"attachments":{"type":"array","items":{"type":"object","properties":{"audio_url":{"type":"string","description":"Audio file to attach. See the <a href='https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio'>HTML audio element</a> for information."},"author_icon":{"type":"string","description":"Displays a tiny icon to the left of the author's name."},"author_link":{"type":"string","description":"Providing this makes the author's name clickable and points to the provided link."},"author_name":{"type":"string","description":"Name of the author."},"collapsed":{"type":"boolean","description":"Causes the image, audio, and video sections to be displayed as collapsed when set to true."},"color":{"type":"string","description":"See <a href='https://developer.mozilla.org/en-US/docs/Web/CSS/background-color'>background-css</a> for the supported colors.'"},"fields":{"type":"array","items":{"type":"object","properties":{"short":{"type":"boolean","description":"Whether this field should be a short field."},"title":{"type":"string","description":"The title of this field."},"value":{"type":"string","description":"The value of this field, displayed underneath the title value."}},"required":["title","value"]}},"image_url":{"type":"string","description":"The image to display, will be big and easy to see."},"message_link":{"type":"string","description":"Only applicable if the `ts` field is provided, as it makes the time clickable to this link."},"text":{"type":"string","description":"The text to display for this attachment, it is different than the message's text."},"thumb_url":{"type":"string","description":"An image that displays to the left of the text, looks better when this is relatively small."},"title":{"type":"string","description":"Title to display for this attachment, displays under the author."},"title_link":{"type":"string","description":"Providing this makes the title clickable, pointing to this link."},"title_link_download":{"type":"boolean","description":"When this is true, a download icon appears and clicking this saves the link to file."},"ts":{"type":"string","description":"Displays the time next to the text portion."},"video_url":{"type":"string","description":"Video file to attach. See the <a href='https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video'>HTML video element</a> for information."}}}},"customFields":{"type":"object","description":"You can add custom fields for messages. For example, set priorities for messages.\n\nYou must enable this option and define the validation in the workspace settings. See the <a href=\"https://docs.rocket.chat/docs/message\" target=\"_blank\">Message</a> settings for further information.","example":{"priority":"high"}}}}],"description":"The JSON request body."}},"required":["x_auth_token","x_user_id"]},
    method: "post",
    pathTemplate: "/api/v1/chat.postMessage",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]}],
    requestBodyContentType: "application/json",
    securityRequirements: []
  }],
  ["get-api-v1-chat_search", {
    name: "get-api-v1-chat_search",
    description: `Search for messages by room ID and text message. 

### Changelog
| Version      | Description | 
| -------------| ------------|
| 0.67.0       | Changed limit query parameter to count|
| 0.60.0       | Added       |
`,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"count":{"type":"number","description":"The number of items to return.  Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"offset":{"type":"number","description":"Number of items to \"skip\" in the query, i.e. requests return count items, skipping the first offset items. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"room_id":{"type":"string","description":"Maps to query parameter \"roomId\" in the upstream API request. The room ID."},"search_text":{"type":"string","description":"Maps to query parameter \"searchText\" in the upstream API request. The text to search for in messages."}},"required":["x_auth_token","x_user_id","room_id","search_text"]},
    method: "get",
    pathTemplate: "/api/v1/chat.search",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]},{"name":"count","in":"query","argName":"count"},{"name":"offset","in":"query","argName":"offset"},{"name":"roomId","in":"query","argName":"room_id","aliases":["roomId","roomid"]},{"name":"searchText","in":"query","argName":"search_text","aliases":["searchText","searchtext"]}],
    requestBodyContentType: undefined,
    securityRequirements: []
  }],
  ["post-api-v1-login", {
    name: "post-api-v1-login",
    description: `-  Although none of the body parameters are required, it's mandatory to include  either the \`user\` AND \`password\`  or only the \`resume\` parameter.

- To authenticate a request, you need to pass the \`userId\` and \`authToken\` values from this JSON response object as headers in the request. The \`authToken\` is passed as \`X-Auth-Token\` header, while the \`userId\` as \`X-User-Id\` header.

-  If LDAP authentication is enabled, you must maintain the login in the same way as you normally do. Similarly, if 2FA is enabled for an LDAP user, everything stays the same.
  
### Changelog
| Version      | Description | 
 | ---------------- | ------------|
 |1.0.0            | Added \`avatarUrl\` property to response       |
 |0.64.0            | Added \`me\` property.      |
 |0.60.0            | Added      |`,
    inputSchema: {"type":"object","properties":{"requestBody":{"type":"object","properties":{"user":{"type":"string","description":"Your user name or email."},"password":{"type":"string","description":"Your pasword."},"resume":{"type":"string","description":"Your previously issued `authToken`."},"code":{"type":"string","description":"The 2FA code. It is required if your account has two-factor authentication enabled ."}},"description":"The JSON request body."}}},
    method: "post",
    pathTemplate: "/api/v1/login",
    executionParameters: [],
    requestBodyContentType: "application/json",
    securityRequirements: []
  }],
]);

export async function operation_post_api_v1_groups_create(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("post-api-v1-groups_create");
  if (!definition) {
    throw new Error("Missing operation definition for post-api-v1-groups_create");
  }

  return executeOperationDefinition("post-api-v1-groups_create", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export async function operation_get_api_v1_groups_history(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("get-api-v1-groups_history");
  if (!definition) {
    throw new Error("Missing operation definition for get-api-v1-groups_history");
  }

  return executeOperationDefinition("get-api-v1-groups_history", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export async function operation_get_api_v1_groups_members(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("get-api-v1-groups_members");
  if (!definition) {
    throw new Error("Missing operation definition for get-api-v1-groups_members");
  }

  return executeOperationDefinition("get-api-v1-groups_members", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export async function operation_post_api_v1_chat_postMessage(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("post-api-v1-chat_postMessage");
  if (!definition) {
    throw new Error("Missing operation definition for post-api-v1-chat_postMessage");
  }

  return executeOperationDefinition("post-api-v1-chat_postMessage", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export async function operation_get_api_v1_chat_search(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("get-api-v1-chat_search");
  if (!definition) {
    throw new Error("Missing operation definition for get-api-v1-chat_search");
  }

  return executeOperationDefinition("get-api-v1-chat_search", definition, toolArgs, securitySchemes, apiBaseUrl);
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
  "post-api-v1-groups_create": operation_post_api_v1_groups_create,
  "get-api-v1-groups_history": operation_get_api_v1_groups_history,
  "get-api-v1-groups_members": operation_get_api_v1_groups_members,
  "post-api-v1-chat_postMessage": operation_post_api_v1_chat_postMessage,
  "get-api-v1-chat_search": operation_get_api_v1_chat_search,
  "post-api-v1-login": operation_post_api_v1_login,
};

