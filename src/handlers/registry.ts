import { HandlerContext } from "./types.js";
import { createIssuesHandlers } from "./issues.js";
import { createProjectsHandlers } from "./projects.js";
import { createTimeEntriesHandlers } from "./time_entries.js";
import { createUserHandlers } from "./users.js";
import { createMembershipsHandlers } from "./memberships.js";
import { formatAllowedStatuses } from "../formatters/projects.js";

/**
 * The handler of every tool, keyed by tool name.
 *
 * Every tool that tools/list.ts lists needs an entry here, or calling it
 * answers "Unknown tool". A test checks the two stay in step.
 */
export function createToolHandlers(context: HandlerContext) {
  return {
    ...createIssuesHandlers(context),
    ...createProjectsHandlers(context, formatAllowedStatuses),
    ...createTimeEntriesHandlers(context),
    ...createUserHandlers(context),
    ...createMembershipsHandlers(context),
  };
}
