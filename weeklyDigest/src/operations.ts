import {
  type JsonObject,
  type McpToolDefinition,
  type OperationExecutionResult,
  type OperationHandler,
  executeOperationDefinition
} from "./workflow-runtime.js";

export const operationDefinitionMap: Map<string, McpToolDefinition> = new Map([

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
  ["get-api-v1-rooms_info", {
    name: "get-api-v1-rooms_info",
    description: `Retrieves the information about the room.

### Changelog
| Version | Description |
| ------- | ----------- |
|0.72.0   | Added       |`,
    inputSchema: {"type":"object","properties":{"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"room_id":{"type":"string","description":"Maps to query parameter \"roomId\" in the upstream API request. The room ID. It is required if the `roomName` is not provided."},"room_name":{"type":"string","description":"Maps to query parameter \"roomName\" in the upstream API request. The room name.  It is required if the `roomId` is not provided."},"fields":{"type":"string","description":"This parameter accepts a JSON object with properties that have a value of 1 or 0 to include or exclude them in the response. For example, to only retrieve the usernames of users: fields=`{ \"username\": 1 }`. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#query-and-fields) to learn more."}},"required":["x_user_id","x_auth_token"]},
    method: "get",
    pathTemplate: "/api/v1/rooms.info",
    executionParameters: [{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]},{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"roomId","in":"query","argName":"room_id","aliases":["roomId","roomid"]},{"name":"roomName","in":"query","argName":"room_name","aliases":["roomName","roomname"]},{"name":"fields","in":"query","argName":"fields"}],
    requestBodyContentType: undefined,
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
  ["get-api-v1-groups_list", {
    name: "get-api-v1-groups_list",
    description: `Lists all the private channels you are a member of.

### Changelog
| Version | Description                                  |
| ------- | -------------------------------------------- |
| 0.67.0  | Removed \`query\` parameter support.           |
| 0.62.0  | Add \`query\` parameter support.               |
| 0.49.0  | Count and offset query parameters supported. |
| 0.33.0  | Added                                        |`,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"offset":{"type":"number","description":"Number of items to \"skip\" in the query, i.e. requests return count items, skipping the first offset items. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"count":{"type":"number","description":"The number of items to return.  Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"sort":{"type":"string","description":"Sort the channels in ascending (`1`) or descending (`-1`) order. The value must be entered as a JSON object. The options are as follows:\n * `name`: Sort by the channel name. For example, `sort={\"name\":1}` (this is the default sorting mechanism).\n * `ts`: Sort by channel creation timestamp. For example, `sort={\"ts\":-1}`\n * `usersCount`: Sort by the number of users in the channel. For example, `sort={\"usersCount\":1}`"}},"required":["x_auth_token","x_user_id"]},
    method: "get",
    pathTemplate: "/api/v1/groups.list",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]},{"name":"offset","in":"query","argName":"offset"},{"name":"count","in":"query","argName":"count"},{"name":"sort","in":"query","argName":"sort"}],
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
  ["get-api-v1-chat_getPinnedMessages", {
    name: "get-api-v1-chat_getPinnedMessages",
    description: `Get the <a href='https://docs.rocket.chat/docs/message-actions#pin-messages' target='_blank'>pinned messages</a> of a room. 

### Changelog
| Version      | Description | 
| ---------------- | ------------|
| 2.0.0           | Added       |`,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"room_id":{"type":"string","description":"Maps to query parameter \"roomId\" in the upstream API request. The room ID."},"offset":{"type":"number","description":"Number of items to \"skip\" in the query, i.e. requests return count items, skipping the first offset items. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"count":{"type":"number","description":"The number of items to return.  Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"sort":{"description":"List of fields to order by, and in which direction. This is a JSON object, with properties listed in desired order, with values of 1 for ascending, or -1 for descending. For example, `{ \"value\": -1, \"_id\": 1 }`. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."}},"required":["x_auth_token","x_user_id","room_id"]},
    method: "get",
    pathTemplate: "/api/v1/chat.getPinnedMessages",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]},{"name":"roomId","in":"query","argName":"room_id","aliases":["roomId","roomid"]},{"name":"offset","in":"query","argName":"offset"},{"name":"count","in":"query","argName":"count"},{"name":"sort","in":"query","argName":"sort"}],
    requestBodyContentType: undefined,
    securityRequirements: []
  }],
  ["get-api-v1-chat_getStarredMessages", {
    name: "get-api-v1-chat_getStarredMessages",
    description: `Get the <a href='https://docs.rocket.chat/docs/message-actions#star-messages' target='_blank'>starred messages</a> of the authenticated user in a room. 

### Changelog
| Version      | Description | 
| ------------ | ------------|
| 2.2.0        | Added       |`,
    inputSchema: {"type":"object","properties":{"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"room_id":{"type":"string","description":"Maps to query parameter \"roomId\" in the upstream API request. The room ID."},"offset":{"type":"number","description":"Number of items to \"skip\" in the query, i.e. requests return count items, skipping the first offset items. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"count":{"type":"number","description":"The number of items to return.  Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."},"sort":{"description":"List of fields to order by, and in which direction. This is a JSON object, with properties listed in desired order, with values of 1 for ascending, or -1 for descending. For example, `{ \"value\": -1, \"_id\": 1 }`. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."}},"required":["x_user_id","x_auth_token","room_id"]},
    method: "get",
    pathTemplate: "/api/v1/chat.getStarredMessages",
    executionParameters: [{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]},{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"roomId","in":"query","argName":"room_id","aliases":["roomId","roomid"]},{"name":"offset","in":"query","argName":"offset"},{"name":"count","in":"query","argName":"count"},{"name":"sort","in":"query","argName":"sort"}],
    requestBodyContentType: undefined,
    securityRequirements: []
  }],
  ["post-api-v1-chat_sendMessage", {
    name: "post-api-v1-chat_sendMessage",
    description: `The difference between \`chat.postMessage\` and \`chat.sendMessage\` is that \`chat.sendMessage\` allows for passing a value for \`_id\` and the other one doesn't. Also, \`chat.sendMessage\` only sends it to one channel whereas the other one allows for sending to more than one channel at a time.<br />

**Note**: You can only send alias and avatar properties if your user has the \`message-impersonate permission\`. We implemented this rule to avoid users impersonating other users. By default, only the bot role has this permission, but that can be changed in **Manage** -> **Permissions** -> **message-impersonate**.

### Change Log
| Version | Description                         |
| ------- | ----------------------------------- |
| 6.8.0   | Allow custom fields in messages     |      
| 6.4.0   | Add \`previewUrls\` param             |
| 2.4.0   | Added validation on user's identity |
| 0.60.0  | Added                               |`,
    inputSchema: {"type":"object","properties":{"x_auth_token":{"type":"string","description":"Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."},"x_user_id":{"type":"string","description":"Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."},"requestBody":{"type":"object","required":["message"],"properties":{"message":{"type":"object","properties":{"t":{"type":"string","description":"The message type e.g. e2e"},"rid":{"type":"string","description":"The room ID where the message is to be sent."},"msg":{"type":"string","description":"The message text to send, it is optional because of attachments."},"alias":{"type":"string","description":"This will cause the message's name to appear as the given alias, but your username will still be displayed. Requires the `impersonate-other-user` permission"},"emoji":{"type":"string","description":"If provided, the avatar will be displayed as the emoji. "},"avatar":{"type":"string","description":"If provided, the avatar will be displayed as the provided image url. Requires the  `impersonate-other-user` permission."},"attachments":{"type":"array","description":"The attachment is an array of objects with any of the following properties. One attachment can have many sections, including:\n* General\n* Author Information\n* Title Information\n* Image\n* Audio\n* Video\n* Table/Fields","items":{"type":"object","properties":{"audio_url":{"type":"string","description":"Audio file to attach. See <a href='https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio' target='_blank'>HTML audio element</a> for information."},"author_icon":{"type":"string","description":"Displays a tiny icon to the left of the author's name."},"author_link":{"type":"string","description":"Providing this makes the author name clickable and points to this link."},"author_name":{"type":"string","description":"Name of the author."},"collapsed":{"type":"boolean","description":"Causes the image, audio, and video sections to be displayed as collapsed when set to true."},"color":{"type":"string","description":"See <a href='https://developer.mozilla.org/en-US/docs/Web/CSS/background-color' target='_blank'>background-css</a> for the supported format."},"fields":{"type":"array","items":{"type":"object","properties":{"short":{"type":"boolean","description":"Whether this field should be a short field."},"title":{"type":"string","description":"The title of this field."},"value":{"type":"string","description":"The value of this field, displayed underneath the title value."}},"required":["title","value"]}},"image_url":{"type":"string","description":"The image to display, will be big and easy to see."},"message_link":{"type":"string","description":"Only applicable if the `ts` parameter is provided, as it makes the time clickable to this link."},"text":{"type":"string","description":"The text to display for this attachment, it is different than the message's text."},"thumb_url":{"type":"string","description":"An image that displays to the left of the text, looks better when this is relatively small."},"title":{"type":"string","description":"Title to display for this attachment, displays under the author."},"title_link":{"type":"string","description":"Providing this makes the title clickable, pointing to this link."},"title_link_download":{"type":"boolean","description":"When this is true, a download icon appears and clicking this saves the link to file."},"ts":{"type":"string","description":"Displays the time next to the text portion."},"video_url":{"type":"string","description":"Video file to attach. See the <a href='https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video' target='blank'>HTML video element</a> for information."}}}},"tmid":{"type":"string","description":"The message ID to create a thread."},"tshow":{"type":"string","description":"Used when replying in a thread. Message will be sent in channel also if value is true"},"blocks":{"type":"array","items":{"type":"object","properties":{"type":{"type":"string"},"text":{"type":"string"}}},"description":"A message block is an array of objects with any of the following properties. To view the example on how to use this parameter, select **Show example** in this body parameters section. Above the example code block, select the drop-down menu, and select the **Message with Blocks** option. For comprehensive information on blocks, refer to the <a href='https://developer.rocket.chat/docs/blocks' target='_blank'>Apps-Engine UI Blocks documentation</a>.\nBlocks can have many sections:\n- type\n- text\n- fields"},"customFields":{"type":"object","description":"You can add custom fields for messages. For example, set priorities for messages.\n\nYou must enable this option and define the validation in the workspace settings. See the <a href='https://docs.rocket.chat/use-rocket.chat/workspace-administration/settings/message' target='_blank'>Message</a> settings for further information."}},"required":["rid"]},"previewUrls":{"type":"array","description":"An array to define which URL previews should be retrieved from each message.","items":{"type":"string"}}},"description":"**Some important things to note about the `previewUrls` parameter include:**\n* If the `previewUrls` array is empty, no URL will be previewed.\n* If the `previewUrls` parameter isn't sent, all URLs (up to a maximum of five external URLs) will be previewed.\n* If the message contains attachments or quotes, no URL is previewed.\n* Internal URLs are not considered in the `previewUrls` array.\n* A maximum of five external URLs is previewed  per message. If there are more than 5 external URLs, no URL is previewed.\n> URLs that include the same text as the <a href='https://docs.rocket.chat/docs/general' target='_blank'>**Site URL**</a> are referred to as Internal URLs."}},"required":["x_auth_token","x_user_id"]},
    method: "post",
    pathTemplate: "/api/v1/chat.sendMessage",
    executionParameters: [{"name":"X-Auth-Token","in":"header","argName":"x_auth_token","aliases":["X-Auth-Token","x-auth-token","X_Auth_Token","xAuthToken"]},{"name":"X-User-Id","in":"header","argName":"x_user_id","aliases":["X-User-Id","x-user-id","X_User_Id","xUserId"]}],
    requestBodyContentType: "application/json",
    securityRequirements: []
  }],
]);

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

export async function operation_get_api_v1_rooms_info(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("get-api-v1-rooms_info");
  if (!definition) {
    throw new Error("Missing operation definition for get-api-v1-rooms_info");
  }

  return executeOperationDefinition("get-api-v1-rooms_info", definition, toolArgs, securitySchemes, apiBaseUrl);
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

export async function operation_get_api_v1_groups_list(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("get-api-v1-groups_list");
  if (!definition) {
    throw new Error("Missing operation definition for get-api-v1-groups_list");
  }

  return executeOperationDefinition("get-api-v1-groups_list", definition, toolArgs, securitySchemes, apiBaseUrl);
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

export async function operation_get_api_v1_chat_getPinnedMessages(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("get-api-v1-chat_getPinnedMessages");
  if (!definition) {
    throw new Error("Missing operation definition for get-api-v1-chat_getPinnedMessages");
  }

  return executeOperationDefinition("get-api-v1-chat_getPinnedMessages", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export async function operation_get_api_v1_chat_getStarredMessages(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("get-api-v1-chat_getStarredMessages");
  if (!definition) {
    throw new Error("Missing operation definition for get-api-v1-chat_getStarredMessages");
  }

  return executeOperationDefinition("get-api-v1-chat_getStarredMessages", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export async function operation_post_api_v1_chat_sendMessage(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("post-api-v1-chat_sendMessage");
  if (!definition) {
    throw new Error("Missing operation definition for post-api-v1-chat_sendMessage");
  }

  return executeOperationDefinition("post-api-v1-chat_sendMessage", definition, toolArgs, securitySchemes, apiBaseUrl);
}

export const operationHandlers: Record<string, OperationHandler> = {
  "post-api-v1-login": operation_post_api_v1_login,
  "get-api-v1-rooms_info": operation_get_api_v1_rooms_info,
  "get-api-v1-groups_history": operation_get_api_v1_groups_history,
  "get-api-v1-groups_list": operation_get_api_v1_groups_list,
  "get-api-v1-groups_members": operation_get_api_v1_groups_members,
  "get-api-v1-chat_getPinnedMessages": operation_get_api_v1_chat_getPinnedMessages,
  "get-api-v1-chat_getStarredMessages": operation_get_api_v1_chat_getStarredMessages,
  "post-api-v1-chat_sendMessage": operation_post_api_v1_chat_sendMessage,
};

