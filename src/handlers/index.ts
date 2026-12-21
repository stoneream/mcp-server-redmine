import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import { redmineClient } from "../lib/client/index.js";
import config from "../lib/config.js";
import { SERVER_INSTRUCTIONS } from "./instructions.js";
import { listTools } from "../tools/list.js";
import { HandlerContext } from "./types.js";
import { createToolHandlers } from "./registry.js";

// Create handler context
const context: HandlerContext = {
  client: redmineClient,
  config: config,
  logger: {
    info: console.log,
    error: console.error,
    warn: console.warn,
    debug: console.debug,
  },
};

// Create handler map
const handlers = createToolHandlers(context);

// Initialize server
const server = new Server(
  {
    name: config.server.name,
    version: config.server.version,
  },
  {
    capabilities: {
      tools: {},
    },
    instructions: SERVER_INSTRUCTIONS,
  },
);

// Tools list handler
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  // Dynamically build the list of tools from the tools module at runtime
  // This ensures that any tool added to tools/index.ts is automatically included.
  tools: listTools(),
}));

// Tool execution handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    const { name, arguments: args } = request.params;

    if (!args || typeof args !== "object") {
      // Even if args is null or undefined, pass it as an empty object for handlers that might not expect args.
      // Specific handlers should validate their own arguments.
    }

    // Execute handler
    // Ensure args is always an object, even if empty.
    const handlerArgs = args || {};
    if (name in handlers) {
      return await handlers[name as keyof typeof handlers](handlerArgs);
    }

    // Unknown tool
    return {
      content: [{ type: "text", text: `Unknown tool: ${name}` }],
      isError: true,
    };
  } catch (error) {
    // Log error details
    console.error("Error in request handler:");
    if (error instanceof Error) {
      console.error("Error type:", error.constructor.name);
      console.error("Error message:", error.message);
      console.error("Stack trace:", error.stack);
      if ("cause" in error && error.cause) {
        console.error("Error cause:", error.cause);
      }
    } else {
      console.error("Unknown error:", String(error));
    }

    // Return simple error message to user
    return {
      content: [
        {
          type: "text",
          text: error instanceof Error ? error.message : String(error),
        },
      ],
      isError: true,
    };
  }
});

// Start server
async function runServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

// Exports
export { server, runServer };
