import { jest, expect, describe, it } from "@jest/globals";
import { createToolHandlers } from "../registry.js";
import { HandlerContext } from "../types.js";
import { listTools } from "../../tools/list.js";

const context = {
  client: {},
  config: {
    redmine: { apiKey: "test-key", host: "http://localhost" },
    server: { name: "test", version: "1.0.0" },
  },
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
} as unknown as HandlerContext;

describe("tool registry", () => {
  const toolNames = listTools().map((t) => t.name);
  const handlerNames = Object.keys(createToolHandlers(context));

  // delete_issue and the watcher tools were once listed without a handler,
  // so calling them answered "Unknown tool"
  it("has a handler for every listed tool", () => {
    expect(toolNames.filter((name) => !handlerNames.includes(name))).toEqual(
      [],
    );
  });

  it("lists every tool that has a handler", () => {
    expect(handlerNames.filter((name) => !toolNames.includes(name))).toEqual(
      [],
    );
  });
});
