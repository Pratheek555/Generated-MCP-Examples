#!/usr/bin/env node
/**
 * MCP Workflow Server generated from OpenAPI spec for authentication v1.0.0
 * Generated on: 2026-04-01T12:28:50.070Z
 */

import dotenv from 'dotenv';
dotenv.config();

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  type Tool,
  type CallToolResult,
  type CallToolRequest
} from "@modelcontextprotocol/sdk/types.js";

import { operationHandlers, operationDefinitionMap } from "./operations.js";
import { runWorkflow } from "./workflow-runtime.js";

export const SERVER_NAME = "authentication";
export const SERVER_VERSION = "1.0.0";
export const API_BASE_URL = "http://localhost:3000";

const server = new Server(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { capabilities: { tools: {} } }
);

const securitySchemes =   {};

const workflowTool: Tool = {
  name: "create-room-kickoffmessage",
  description: `Used to create a room and invite users and also send a kick off message.

Runs a sequential workflow across generated API operations. Available operations: post-api-v1-login, get-api-v1-users_list, post-api-v1-channels_create, post-api-v1-channels_invite, post-api-v1-chat_sendMessage. Workflow steps run in order. Outputs are not copied into later step arguments automatically. To reuse a prior result, pass a reference object like {"$from":"<stepId>.data.someField"} as the value for the target argument.`,
  inputSchema:   {
    "type": "object",
    "properties": {
      "steps": {
        "type": "array",
        "description": "Ordered workflow steps. Each step must include the exact arguments required by its selected operation. For request bodies, provide body fields directly here or nest them under requestBody.",
        "items": {
          "oneOf": [
            {
              "type": "object",
              "required": [
                "id",
                "operation"
              ],
              "additionalProperties": false,
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Unique workflow step id. Later steps can reference this step via $from."
                },
                "operation": {
                  "type": "string",
                  "enum": [
                    "post-api-v1-login"
                  ],
                  "description": "-  Although none of the body parameters are required, it's mandatory to include  either the `user` AND `password`  or only the `resume` parameter.\n\n- To authenticate a request, you need to pass the `userId` and `authToken` values from this JSON response object as headers in the request. The `authToken` is passed as `X-Auth-Token` header, while the `userId` as `X-User-Id` header.\n\n-  If LDAP authentication is enabled, you must maintain the login in the same way as you normally do. Similarly, if 2FA is enabled for an LDAP user, everything stays the same.\n  \n### Changelog\n| Version      | Description | \n | ---------------- | ------------|\n |1.0.0            | Added `avatarUrl` property to response       |\n |0.64.0            | Added `me` property.      |\n |0.60.0            | Added      |"
                },
                "arguments": {
                  "type": "object",
                  "properties": {
                    "requestBody": {
                      "type": "object",
                      "properties": {
                        "user": {
                          "type": "string",
                          "description": "Your user name or email."
                        },
                        "password": {
                          "type": "string",
                          "description": "Your pasword."
                        },
                        "resume": {
                          "type": "string",
                          "description": "Your previously issued `authToken`."
                        },
                        "code": {
                          "type": "string",
                          "description": "The 2FA code. It is required if your account has two-factor authentication enabled ."
                        }
                      },
                      "description": "The JSON request body."
                    }
                  },
                  "description": "Workflow steps run in order. Outputs are not copied into later step arguments automatically. To reuse a prior result, pass a reference object like {\"$from\":\"<stepId>.data.someField\"} as the value for the target argument."
                }
              }
            },
            {
              "type": "object",
              "required": [
                "id",
                "operation"
              ],
              "additionalProperties": false,
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Unique workflow step id. Later steps can reference this step via $from."
                },
                "operation": {
                  "type": "string",
                  "enum": [
                    "get-api-v1-users_list"
                  ],
                  "description": "Gets all of the users in the system and their information. The result is limited to what the request sender has permission to view. <br>\n**Permissons required**:\n- `view-d-room`: Required to view direct messages\n- `view-full-other-user-info`: Required to view complete user information (e.g., account creation date, last login)\n- `view-outside-room`: (Only required if the setting `Apply_permission_view-outside-room` is enabled on under **Settings** > **General** > **Rest API**). Required to view rooms that the user is not a member of.\n\n### Changelog\n| Version      | Description |\n| ---------------- | ------------|\n|0.49.0            | `Count` and `offset` query parameters supported.       |\n|0.35.0            | Added       |"
                },
                "arguments": {
                  "type": "object",
                  "properties": {
                    "x_auth_token": {
                      "type": "string",
                      "description": "Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."
                    },
                    "x_user_id": {
                      "type": "string",
                      "description": "Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."
                    },
                    "query": {
                      "description": "This parameter allows you to use MongoDB query operators to search for specific data. For example, to query users with a name that contains the letter \"g\": query=`{ \"name\": { \"$regex\": \"g\" }}`. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#query-and-fields) to learn more."
                    },
                    "fields": {
                      "type": "string",
                      "description": "This parameter accepts a JSON object with properties that have a value of 1 or 0 to include or exclude them in the response. For example, to only retrieve the usernames of users: fields=`{ \"username\": 1 }`. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#query-and-fields) to learn more."
                    },
                    "offset": {
                      "type": "number",
                      "description": "Number of items to \"skip\" in the query, i.e. requests return count items, skipping the first offset items. Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."
                    },
                    "count": {
                      "type": "number",
                      "description": "The number of items to return.  Refer to the [official documentation](https://developer.rocket.chat/apidocs/query-parameters#pagination) to learn more."
                    },
                    "sort": {
                      "type": "string",
                      "description": "Sort the users in ascending (`1`) or descending (`-1`) order. The value must be entered as a JSON string. The options are as follows:\n * `status`: Sort by users' status. For example, `sort={\"status\":1}` (this maps to the `active` status).\n * `createdAt`: Sort by the time of user creation. For example, `sort={\"createdAt\":-1}`\n * `sort`: Sort by user name. For example, `sort={\"name\":1}`"
                    }
                  },
                  "required": [
                    "x_auth_token",
                    "x_user_id"
                  ],
                  "description": "Workflow steps run in order. Outputs are not copied into later step arguments automatically. To reuse a prior result, pass a reference object like {\"$from\":\"<stepId>.data.someField\"} as the value for the target argument."
                }
              }
            },
            {
              "type": "object",
              "required": [
                "id",
                "operation"
              ],
              "additionalProperties": false,
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Unique workflow step id. Later steps can reference this step via $from."
                },
                "operation": {
                  "type": "string",
                  "enum": [
                    "post-api-v1-channels_create"
                  ],
                  "description": "Create a public channel. Optionally, include specified users. The channel creator is included as a member by default. Permission required: `create-c`.\nChannel naming has restraints following the regex filter `[0-9a-zA-Z-_.]+` by default. See <a href=\"https://docs.rocket.chat/docs/general#utf8\" target=\"_blank\">UTF8 Settings</a> to modify regex filter for channel names. Channel names must not allow for any whitespaces.\n\n### Changelog\n\n| Version | Description               |\n| ------- | ------------------------- |\n| 6.4.1   | Added `excludeSelf` param |\n| 0.13.0  | Added                     |"
                },
                "arguments": {
                  "type": "object",
                  "properties": {
                    "x_auth_token": {
                      "type": "string",
                      "description": "Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."
                    },
                    "x_user_id": {
                      "type": "string",
                      "description": "Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."
                    },
                    "requestBody": {
                      "type": "object",
                      "properties": {
                        "name": {
                          "type": "string",
                          "description": "The name of the channel."
                        },
                        "members": {
                          "type": "array",
                          "description": "An array of the users to be added to the channel when it is created.",
                          "items": {
                            "type": "string"
                          }
                        },
                        "readOnly": {
                          "type": "boolean",
                          "description": "Set if the channel is read only or not. It is `false` by default."
                        },
                        "excludeSelf": {
                          "type": "boolean",
                          "description": "If set to true, the user calling the endpoint is not automatically added as a member of the channel. The default `value` is false."
                        },
                        "customFields": {
                          "type": "object",
                          "description": "If you have defined custom fields for your workspace, you can provide them in this object parameter. For details, see the <a href='https://docs.rocket.chat/docs/custom-fields' target='_blank'>Custom Fields</a> document."
                        },
                        "extraData": {
                          "type": "object",
                          "description": "Enter the following details for the object:\n- `broadcast`: Whether the channel should be a broadcast room.\n- `encrypted`: Whether the channel should be encrypted.\n- `teamId`: Enter an existing team ID for this channel. You need the `create-team-channel` permission to add a team to a channel.\n\nFor more information, see <a href='https://docs.rocket.chat/use-rocket.chat/user-guides/rooms/channels#channel-privacy-and-encryption' target='_blank'>Channels</a>"
                        }
                      },
                      "required": [
                        "name"
                      ],
                      "description": "The JSON request body."
                    }
                  },
                  "required": [
                    "x_auth_token",
                    "x_user_id"
                  ],
                  "description": "Workflow steps run in order. Outputs are not copied into later step arguments automatically. To reuse a prior result, pass a reference object like {\"$from\":\"<stepId>.data.someField\"} as the value for the target argument."
                }
              }
            },
            {
              "type": "object",
              "required": [
                "id",
                "operation"
              ],
              "additionalProperties": false,
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Unique workflow step id. Later steps can reference this step via $from."
                },
                "operation": {
                  "type": "string",
                  "enum": [
                    "post-api-v1-channels_invite"
                  ],
                  "description": "Add a user or bulk users to a channel.\n\nFor a user to invite other users, they must match at least one of the following premises:\n- The user is part of a room of any type and has the `add-user-to-joined-room` permission.\n- The user is part of a public room `(t: 'c')` and has the `add-user-to-any-c-room` permission.\n- The user is part of a private room `(t: 'p')` and has the `add-user-to-any-p-room` permission.\n\n### Changelog\n\n| Version | Description               |\n| ------- | ------------------------- |\n| 0.48.0  | Added                  |"
                },
                "arguments": {
                  "type": "object",
                  "properties": {
                    "x_auth_token": {
                      "type": "string",
                      "description": "Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."
                    },
                    "x_user_id": {
                      "type": "string",
                      "description": "Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."
                    },
                    "requestBody": {
                      "type": "object",
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "roomId": {
                              "type": "string",
                              "description": "The channel's ID.",
                              "example": "nSYqWzZ4GsKTX4dyK"
                            },
                            "userId": {
                              "type": "string",
                              "description": "The user id to be invited.",
                              "example": "ByehQjC44FwMeiLbX"
                            }
                          },
                          "required": [
                            "roomId",
                            "userId"
                          ]
                        },
                        {
                          "type": "object",
                          "properties": {
                            "roomId": {
                              "type": "string",
                              "description": "The channel's id",
                              "example": "nSYqWzZ4GsKTX4dyK"
                            },
                            "userIds": {
                              "type": "array",
                              "description": "An array of the userId of users to be invited",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string"
                                  },
                                  "value": {
                                    "type": "string"
                                  }
                                }
                              }
                            }
                          },
                          "required": [
                            "roomId",
                            "userIds"
                          ]
                        }
                      ],
                      "description": "The JSON request body."
                    }
                  },
                  "required": [
                    "x_auth_token",
                    "x_user_id"
                  ],
                  "description": "Workflow steps run in order. Outputs are not copied into later step arguments automatically. To reuse a prior result, pass a reference object like {\"$from\":\"<stepId>.data.someField\"} as the value for the target argument."
                }
              }
            },
            {
              "type": "object",
              "required": [
                "id",
                "operation"
              ],
              "additionalProperties": false,
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Unique workflow step id. Later steps can reference this step via $from."
                },
                "operation": {
                  "type": "string",
                  "enum": [
                    "post-api-v1-chat_sendMessage"
                  ],
                  "description": "The difference between `chat.postMessage` and `chat.sendMessage` is that `chat.sendMessage` allows for passing a value for `_id` and the other one doesn't. Also, `chat.sendMessage` only sends it to one channel whereas the other one allows for sending to more than one channel at a time.<br />\n\n**Note**: You can only send alias and avatar properties if your user has the `message-impersonate permission`. We implemented this rule to avoid users impersonating other users. By default, only the bot role has this permission, but that can be changed in **Manage** -> **Permissions** -> **message-impersonate**.\n\n### Change Log\n| Version | Description                         |\n| ------- | ----------------------------------- |\n| 6.8.0   | Allow custom fields in messages     |      \n| 6.4.0   | Add `previewUrls` param             |\n| 2.4.0   | Added validation on user's identity |\n| 0.60.0  | Added                               |"
                },
                "arguments": {
                  "type": "object",
                  "properties": {
                    "x_auth_token": {
                      "type": "string",
                      "description": "Maps to header parameter \"X-Auth-Token\" in the upstream API request. The `authToken` of the authenticated user."
                    },
                    "x_user_id": {
                      "type": "string",
                      "description": "Maps to header parameter \"X-User-Id\" in the upstream API request. The `userId` of the authenticated user."
                    },
                    "requestBody": {
                      "type": "object",
                      "required": [
                        "message"
                      ],
                      "properties": {
                        "message": {
                          "type": "object",
                          "properties": {
                            "t": {
                              "type": "string",
                              "description": "The message type e.g. e2e"
                            },
                            "rid": {
                              "type": "string",
                              "description": "The room ID where the message is to be sent."
                            },
                            "msg": {
                              "type": "string",
                              "description": "The message text to send, it is optional because of attachments."
                            },
                            "alias": {
                              "type": "string",
                              "description": "This will cause the message's name to appear as the given alias, but your username will still be displayed. Requires the `impersonate-other-user` permission"
                            },
                            "emoji": {
                              "type": "string",
                              "description": "If provided, the avatar will be displayed as the emoji. "
                            },
                            "avatar": {
                              "type": "string",
                              "description": "If provided, the avatar will be displayed as the provided image url. Requires the  `impersonate-other-user` permission."
                            },
                            "attachments": {
                              "type": "array",
                              "description": "The attachment is an array of objects with any of the following properties. One attachment can have many sections, including:\n* General\n* Author Information\n* Title Information\n* Image\n* Audio\n* Video\n* Table/Fields",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "audio_url": {
                                    "type": "string",
                                    "description": "Audio file to attach. See <a href='https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio' target='_blank'>HTML audio element</a> for information."
                                  },
                                  "author_icon": {
                                    "type": "string",
                                    "description": "Displays a tiny icon to the left of the author's name."
                                  },
                                  "author_link": {
                                    "type": "string",
                                    "description": "Providing this makes the author name clickable and points to this link."
                                  },
                                  "author_name": {
                                    "type": "string",
                                    "description": "Name of the author."
                                  },
                                  "collapsed": {
                                    "type": "boolean",
                                    "description": "Causes the image, audio, and video sections to be displayed as collapsed when set to true."
                                  },
                                  "color": {
                                    "type": "string",
                                    "description": "See <a href='https://developer.mozilla.org/en-US/docs/Web/CSS/background-color' target='_blank'>background-css</a> for the supported format."
                                  },
                                  "fields": {
                                    "type": "array",
                                    "items": {
                                      "type": "object",
                                      "properties": {
                                        "short": {
                                          "type": "boolean",
                                          "description": "Whether this field should be a short field."
                                        },
                                        "title": {
                                          "type": "string",
                                          "description": "The title of this field."
                                        },
                                        "value": {
                                          "type": "string",
                                          "description": "The value of this field, displayed underneath the title value."
                                        }
                                      },
                                      "required": [
                                        "title",
                                        "value"
                                      ]
                                    }
                                  },
                                  "image_url": {
                                    "type": "string",
                                    "description": "The image to display, will be big and easy to see."
                                  },
                                  "message_link": {
                                    "type": "string",
                                    "description": "Only applicable if the `ts` parameter is provided, as it makes the time clickable to this link."
                                  },
                                  "text": {
                                    "type": "string",
                                    "description": "The text to display for this attachment, it is different than the message's text."
                                  },
                                  "thumb_url": {
                                    "type": "string",
                                    "description": "An image that displays to the left of the text, looks better when this is relatively small."
                                  },
                                  "title": {
                                    "type": "string",
                                    "description": "Title to display for this attachment, displays under the author."
                                  },
                                  "title_link": {
                                    "type": "string",
                                    "description": "Providing this makes the title clickable, pointing to this link."
                                  },
                                  "title_link_download": {
                                    "type": "boolean",
                                    "description": "When this is true, a download icon appears and clicking this saves the link to file."
                                  },
                                  "ts": {
                                    "type": "string",
                                    "description": "Displays the time next to the text portion."
                                  },
                                  "video_url": {
                                    "type": "string",
                                    "description": "Video file to attach. See the <a href='https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video' target='blank'>HTML video element</a> for information."
                                  }
                                }
                              }
                            },
                            "tmid": {
                              "type": "string",
                              "description": "The message ID to create a thread."
                            },
                            "tshow": {
                              "type": "string",
                              "description": "Used when replying in a thread. Message will be sent in channel also if value is true"
                            },
                            "blocks": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string"
                                  },
                                  "text": {
                                    "type": "string"
                                  }
                                }
                              },
                              "description": "A message block is an array of objects with any of the following properties. To view the example on how to use this parameter, select **Show example** in this body parameters section. Above the example code block, select the drop-down menu, and select the **Message with Blocks** option. For comprehensive information on blocks, refer to the <a href='https://developer.rocket.chat/docs/blocks' target='_blank'>Apps-Engine UI Blocks documentation</a>.\nBlocks can have many sections:\n- type\n- text\n- fields"
                            },
                            "customFields": {
                              "type": "object",
                              "description": "You can add custom fields for messages. For example, set priorities for messages.\n\nYou must enable this option and define the validation in the workspace settings. See the <a href='https://docs.rocket.chat/use-rocket.chat/workspace-administration/settings/message' target='_blank'>Message</a> settings for further information."
                            }
                          },
                          "required": [
                            "rid"
                          ]
                        },
                        "previewUrls": {
                          "type": "array",
                          "description": "An array to define which URL previews should be retrieved from each message.",
                          "items": {
                            "type": "string"
                          }
                        }
                      },
                      "description": "**Some important things to note about the `previewUrls` parameter include:**\n* If the `previewUrls` array is empty, no URL will be previewed.\n* If the `previewUrls` parameter isn't sent, all URLs (up to a maximum of five external URLs) will be previewed.\n* If the message contains attachments or quotes, no URL is previewed.\n* Internal URLs are not considered in the `previewUrls` array.\n* A maximum of five external URLs is previewed  per message. If there are more than 5 external URLs, no URL is previewed.\n> URLs that include the same text as the <a href='https://docs.rocket.chat/docs/general' target='_blank'>**Site URL**</a> are referred to as Internal URLs."
                    }
                  },
                  "required": [
                    "x_auth_token",
                    "x_user_id"
                  ],
                  "description": "Workflow steps run in order. Outputs are not copied into later step arguments automatically. To reuse a prior result, pass a reference object like {\"$from\":\"<stepId>.data.someField\"} as the value for the target argument."
                }
              }
            }
          ]
        }
      }
    },
    "required": [
      "steps"
    ]
  }
};


server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: [workflowTool] };
});


server.setRequestHandler(CallToolRequestSchema, async (request: CallToolRequest): Promise<CallToolResult> => {
  const { name: toolName, arguments: toolArgs } = request.params;
  if (toolName !== workflowTool.name) {
    console.error(`Error: Unknown tool requested: ${toolName}`);
    return { content: [{ type: "text", text: `Error: Unknown tool requested: ${toolName}` }] };
  }

  const workflowResult = await runWorkflow(
    toolArgs ?? {},
    operationHandlers,
    operationDefinitionMap,
    securitySchemes,
    API_BASE_URL
  );

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(workflowResult, null, 2)
      }
    ]
  };
});


async function main() {
// Set up stdio transport
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error(`${SERVER_NAME} MCP Server (v${SERVER_VERSION}) running on stdio${API_BASE_URL ? `, proxying API at ${API_BASE_URL}` : ''}`);
  } catch (error) {
    console.error("Error during server startup:", error);
    process.exit(1);
  }
}

async function cleanup() {
    console.error("Shutting down MCP server...");
    process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

main().catch((error) => {
  console.error("Fatal error in main execution:", error);
  process.exit(1);
});
