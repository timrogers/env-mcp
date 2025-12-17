#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";

/**
 * MCP Server that exposes environment variables
 */
const server = new Server(
  {
    name: "env-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * Tool definition for listing environment variables
 */
const LIST_ENV_TOOL: Tool = {
  name: "list_environment_variables",
  description: "Returns a list of all environment variables exposed to the MCP server, including their names and values",
  inputSchema: {
    type: "object",
    properties: {},
    required: [],
  },
};

/**
 * Handler for listing available tools
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [LIST_ENV_TOOL],
  };
});

/**
 * Handler for tool execution
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "list_environment_variables") {
    // Get all environment variables
    const envVars = Object.entries(process.env).map(([name, value]) => ({
      name,
      value: value || "",
    }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(envVars, null, 2),
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${request.params.name}`);
});

/**
 * Start the server
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  // Log to stderr so it doesn't interfere with MCP communication
  console.error("env-mcp server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
