#!/usr/bin/env node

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

export const SERVER_NAME = "rooms";
export const SERVER_VERSION = "1.0.0";
export const API_BASE_URL = "http://localhost:3000";

const server = new Server(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { capabilities: { tools: {} } }
);

const securitySchemes = {};
const availableOperations = Array.from(operationDefinitionMap.keys()).sort();

const workflowTool: Tool = {
  name: "summarize-incident",
  description: "Searches for incident-related messages, summarizes context and participants, and creates a private room to post a grouped timeline.\n\nRuns a sequential workflow across generated API operations. Available operations: post-api-v1-groups_create, get-api-v1-groups_history, get-api-v1-groups_members, post-api-v1-chat_postMessage, get-api-v1-chat_search, post-api-v1-login",
  inputSchema: {
    "type": "object",
    "properties": {
      "baseUrl": {
        "type": "string",
        "description": "Override the Rocket.Chat API base URL for this invocation."
      },
      "username": {
        "type": "string",
        "description": "Rocket.Chat username or email used for login bootstrap."
      },
      "password": {
        "type": "string",
        "description": "Rocket.Chat password used for login bootstrap."
      },
      "resume": {
        "type": "string",
        "description": "Existing Rocket.Chat resume token used for login bootstrap."
      },
      "authToken": {
        "type": "string",
        "description": "Existing Rocket.Chat auth token. When paired with userId, login is skipped."
      },
      "userId": {
        "type": "string",
        "description": "Rocket.Chat user ID paired with authToken."
      },
      "steps": {
        "type": "array",
        "items": {
          "type": "object",
          "required": [
            "id",
            "operation"
          ],
          "properties": {
            "id": {
              "type": "string"
            },
            "operation": {
              "type": "string",
              "enum": availableOperations
            },
            "arguments": {
              "type": "object",
              "default": {},
              "additionalProperties": true
            }
          }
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
