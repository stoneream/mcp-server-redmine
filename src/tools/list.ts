import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import * as tools from "./index.js";
import { withAnnotations } from "./annotations.js";

/**
 * All tool definitions exported from tools/index.ts, with their annotations
 */
export function listTools(): Tool[] {
  return (
    Object.values(tools).filter(
      (t) =>
        typeof t === "object" &&
        t !== null &&
        "name" in t &&
        "description" in t &&
        "inputSchema" in t,
    ) as Tool[]
  ).map(withAnnotations);
}
