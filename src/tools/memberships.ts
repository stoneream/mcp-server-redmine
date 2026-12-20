import { Tool } from "@modelcontextprotocol/sdk/types.js";

// List project memberships tool
export const MEMBERSHIP_LIST_TOOL: Tool = {
  name: "list_project_memberships",
  description:
    "List the members of a project with their roles. " +
    "Each entry has a membership ID, a user or group, and roles. " +
    "Available since Redmine 1.4",
  inputSchema: {
    type: "object",
    properties: {
      project_id: {
        type: "string",
        description: "Project ID as number or key as text",
      },
      offset: {
        type: "number",
        description: "Number of memberships to skip",
        default: 0,
        minimum: 0,
      },
      limit: {
        type: "number",
        description: "Maximum memberships to return, from 1 to 100",
        minimum: 1,
        maximum: 100,
        default: 25,
      },
    },
    required: ["project_id"],
  },
};

// Create project membership tool
export const MEMBERSHIP_CREATE_TOOL: Tool = {
  name: "create_project_membership",
  description:
    "Add a user or group to a project with one or more roles. " +
    "Find role IDs with list_roles and user IDs with list_users. " +
    "Available since Redmine 1.4",
  inputSchema: {
    type: "object",
    properties: {
      project_id: {
        type: "string",
        description: "Project ID as number or key as text",
      },
      user_id: {
        type: "number",
        description: "ID of the user or group to add",
      },
      role_ids: {
        type: "array",
        description: "IDs of the roles to give",
        items: {
          type: "number",
        },
        minItems: 1,
      },
    },
    required: ["project_id", "user_id", "role_ids"],
  },
};

// Delete project membership tool
export const MEMBERSHIP_DELETE_TOOL: Tool = {
  name: "delete_project_membership",
  description:
    "Remove a member from a project. " +
    "Takes the membership ID from list_project_memberships, not the user ID. " +
    "Inherited memberships cannot be removed. " +
    "Available since Redmine 1.4",
  inputSchema: {
    type: "object",
    properties: {
      membership_id: {
        type: "number",
        description: "ID of the membership to remove",
      },
    },
    required: ["membership_id"],
  },
};

// List roles tool
export const ROLE_LIST_TOOL: Tool = {
  name: "list_roles",
  description:
    "List all roles with their IDs, for use with create_project_membership. " +
    "Available since Redmine 1.4",
  inputSchema: {
    type: "object",
    properties: {},
  },
};
