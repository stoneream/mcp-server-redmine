import { BaseClient } from "./base.js";
import type {
  RedmineMembership,
  RedmineMembershipCreate,
  RedmineMembershipList,
  RedmineRole,
} from "../types/index.js";

export class MembershipsClient extends BaseClient {
  /**
   * List the memberships of a project
   * Available since Redmine 1.4
   *
   * @param projectIdOrIdentifier Project ID or identifier
   * @param params Pagination parameters
   */
  async getProjectMemberships(
    projectIdOrIdentifier: number | string,
    params?: { limit?: number; offset?: number },
  ): Promise<RedmineMembershipList> {
    const query = params ? this.encodeQueryParams(params) : "";
    return await this.performRequest<RedmineMembershipList>(
      `projects/${projectIdOrIdentifier}/memberships.json${query ? `?${query}` : ""}`,
    );
  }

  /**
   * Add a user or group to a project with the given roles
   * Available since Redmine 1.4
   *
   * @param projectIdOrIdentifier Project ID or identifier
   * @param membership User or group ID and role IDs
   */
  async createProjectMembership(
    projectIdOrIdentifier: number | string,
    membership: RedmineMembershipCreate,
  ): Promise<{ membership: RedmineMembership }> {
    return await this.performRequest<{ membership: RedmineMembership }>(
      `projects/${projectIdOrIdentifier}/memberships.json`,
      {
        method: "POST",
        body: JSON.stringify({ membership }),
      },
    );
  }

  /**
   * Remove a membership
   * Available since Redmine 1.4
   *
   * @param id Membership ID
   */
  async deleteMembership(id: number): Promise<void> {
    await this.performRequest(`memberships/${id}.json`, {
      method: "DELETE",
    });
  }

  /**
   * List all roles
   * Available since Redmine 1.4
   */
  async getRoles(): Promise<{ roles: RedmineRole[] }> {
    return await this.performRequest<{ roles: RedmineRole[] }>("roles.json");
  }
}
