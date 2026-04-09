import {
  type JsonObject,
  type McpToolDefinition,
  type OperationExecutionResult,
  type OperationHandler,
  executeOperationDefinition
} from "./workflow-runtime.js";

export const operationDefinitionMap: Map<string, McpToolDefinition> = new Map([

  ["post-api-v1-livechat-message", {
    name: "post-api-v1-livechat-message",
    description: `Send a new message in a Livechat room.`,
    inputSchema: {"type":"object","properties":{"requestBody":{"type":"object","properties":{"token":{"type":"string","description":"The visitor token."},"rid":{"type":"string","description":"The room ID."},"msg":{"type":"string","description":"The message to send to the visitor."},"_id":{"type":"string","description":"If you do not enter any value, a message ID is automatically generated. If you want to override the message ID in the database with your own, enter a random unique string."},"agent":{"type":"object","description":"Enter the ID and the username of the agent to whom you want to send the message.","properties":{"agentId":{"type":"string"},"username":{"type":"string"}}}},"required":["token","rid","msg"],"description":"The JSON request body."}}},
    method: "post",
    pathTemplate: "/api/v1/livechat/message",
    executionParameters: [],
    requestBodyContentType: "application/json",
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

export async function operation_post_api_v1_livechat_message(
  toolArgs: JsonObject,
  securitySchemes: Record<string, any>,
  apiBaseUrl: string
): Promise<OperationExecutionResult> {
  const definition = operationDefinitionMap.get("post-api-v1-livechat-message");
  if (!definition) {
    throw new Error("Missing operation definition for post-api-v1-livechat-message");
  }

  return executeOperationDefinition("post-api-v1-livechat-message", definition, toolArgs, securitySchemes, apiBaseUrl);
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
  "post-api-v1-livechat-message": operation_post_api_v1_livechat_message,
  "post-api-v1-chat_postMessage": operation_post_api_v1_chat_postMessage,
  "post-api-v1-login": operation_post_api_v1_login,
};

