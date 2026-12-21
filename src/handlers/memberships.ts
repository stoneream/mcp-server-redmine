import {
  HandlerContext,
  ToolResponse,
  ValidationError,
  asPositiveInteger,
  asProjectIdOrIdentifier,
  extractPaginationParams,
} from "./types.js";
import * as formatters from "../formatters/index.js";

function argsOf(args: unknown): Record<string, unknown> {
  if (typeof args !== "object" || args === null) {
    throw new ValidationError("Arguments must be an object");
  }
  return args as Record<string, unknown>;
}

async function run(action: () => Promise<string>): Promise<ToolResponse> {
  try {
    return {
      content: [{ type: "text", text: await action() }],
      isError: false,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text:
            error instanceof ValidationError
              ? `Input Error: ${message}`
              : `API Error: ${message}`,
        },
      ],
      isError: true,
    };
  }
}

/**
 * Creates handlers for project memberships and roles
 */
export function createMembershipsHandlers(context: HandlerContext) {
  const { client } = context;

  return {
    list_project_memberships: async (args: unknown): Promise<ToolResponse> =>
      run(async () => {
        const argsObj = argsOf(args);
        const projectId = asProjectIdOrIdentifier(argsObj.project_id);
        const pagination = extractPaginationParams(argsObj);
        const response = await client.memberships.getProjectMemberships(
          projectId,
          pagination,
        );
        return formatters.formatMemberships(response);
      }),

    create_project_membership: async (args: unknown): Promise<ToolResponse> =>
      run(async () => {
        const argsObj = argsOf(args);
        const projectId = asProjectIdOrIdentifier(argsObj.project_id);
        const userId = asPositiveInteger(argsObj.user_id, "user_id");
        if (!Array.isArray(argsObj.role_ids) || argsObj.role_ids.length === 0) {
          throw new ValidationError(
            "role_ids is required and must be a non-empty array of role IDs",
          );
        }
        const roleIds = argsObj.role_ids.map((id) =>
          asPositiveInteger(id, "role_ids"),
        );
        const { membership } = await client.memberships.createProjectMembership(
          projectId,
          {
            user_id: userId,
            role_ids: roleIds,
          },
        );
        return formatters.formatMembershipCreated(membership);
      }),

    delete_project_membership: async (args: unknown): Promise<ToolResponse> =>
      run(async () => {
        const id = asPositiveInteger(
          argsOf(args).membership_id,
          "membership_id",
        );
        await client.memberships.deleteMembership(id);
        return formatters.formatMembershipDeleted(id);
      }),

    list_roles: async (): Promise<ToolResponse> =>
      run(async () => {
        const { roles } = await client.memberships.getRoles();
        return formatters.formatRoles(roles);
      }),
  };
}
