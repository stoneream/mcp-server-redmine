import type { Tool } from "@modelcontextprotocol/sdk/types.js";

type ToolAnnotations = NonNullable<Tool["annotations"]>;

// Only reads from Redmine
const READ: ToolAnnotations = {
  readOnlyHint: true,
  openWorldHint: false,
};

// Adds data without changing or removing what is there
const ADD: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
};

// Overwrites or removes data
const CHANGE: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: false,
  openWorldHint: false,
};

// Changes who can see or do what (members, roles, accounts, visibility).
// The MCP spec would call some of these additive, but they are marked
// destructive so that clients ask before giving anyone access.
const ACCESS: ToolAnnotations = CHANGE;

/**
 * Annotations for every tool, so that clients can tell read-only tools from
 * tools that change data or access and ask the user before running those.
 */
export const TOOL_ANNOTATIONS: Record<string, ToolAnnotations> = {
  // Issues
  list_issues: READ,
  get_issue: READ,
  list_issue_statuses: READ,
  create_issue: ADD,
  update_issue: CHANGE,
  delete_issue: { ...CHANGE, idempotentHint: true },
  add_issue_watcher: { ...ADD, idempotentHint: true },
  remove_issue_watcher: { ...CHANGE, idempotentHint: true },

  // Projects
  list_projects: READ,
  show_project: READ,
  list_project_statuses: READ,
  // A new project can be public, and its creator gets a role in it
  create_project: ACCESS,
  update_project: ACCESS,
  archive_project: { ...CHANGE, idempotentHint: true },
  unarchive_project: { ...ADD, idempotentHint: true },
  delete_project: { ...CHANGE, idempotentHint: true },

  // Time entries
  list_time_entries: READ,
  show_time_entry: READ,
  create_time_entry_for_project: ADD,
  create_time_entry_for_issue: ADD,
  update_time_entry: CHANGE,
  delete_time_entry: { ...CHANGE, idempotentHint: true },

  // Users
  list_users: READ,
  show_user: READ,
  create_user: ACCESS,
  update_user: ACCESS,
  delete_user: { ...CHANGE, idempotentHint: true },

  // Memberships
  list_project_memberships: READ,
  list_roles: READ,
  create_project_membership: ACCESS,
  delete_project_membership: { ...ACCESS, idempotentHint: true },
};

/**
 * Attach the tool's annotations. A tool missing from the table is treated as
 * the most cautious kind, one that changes data, rather than as read-only.
 */
export function withAnnotations(tool: Tool): Tool {
  return { ...tool, annotations: TOOL_ANNOTATIONS[tool.name] ?? CHANGE };
}
