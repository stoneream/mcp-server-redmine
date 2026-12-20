import { jest, expect, describe, it, beforeEach } from "@jest/globals";
import type { Mock } from "jest-mock";
import { createMembershipsHandlers } from "../../memberships.js";
import { HandlerContext } from "../../types.js";
import type { RedmineMembership } from "../../../lib/types/index.js";

type MembershipsClient = HandlerContext["client"]["memberships"];

const membership: RedmineMembership = {
  id: 74,
  project: { id: 27, name: "shoku" },
  user: { id: 1, name: "Admin" },
  roles: [{ id: 3, name: "admin" }],
};

describe("membership handlers", () => {
  let handlers: ReturnType<typeof createMembershipsHandlers>;
  let memberships: {
    getProjectMemberships: Mock<MembershipsClient["getProjectMemberships"]>;
    createProjectMembership: Mock<MembershipsClient["createProjectMembership"]>;
    deleteMembership: Mock<MembershipsClient["deleteMembership"]>;
    getRoles: Mock<MembershipsClient["getRoles"]>;
  };

  beforeEach(() => {
    memberships = {
      getProjectMemberships:
        jest.fn<MembershipsClient["getProjectMemberships"]>(),
      createProjectMembership:
        jest.fn<MembershipsClient["createProjectMembership"]>(),
      deleteMembership: jest.fn<MembershipsClient["deleteMembership"]>(),
      getRoles: jest.fn<MembershipsClient["getRoles"]>(),
    };
    handlers = createMembershipsHandlers({
      client: { memberships } as unknown as HandlerContext["client"],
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
    });
  });

  it("list_project_memberships lists the members of a project by key", async () => {
    memberships.getProjectMemberships.mockResolvedValueOnce({
      memberships: [membership],
      total_count: 1,
      offset: 0,
      limit: 25,
    });

    const result = await handlers.list_project_memberships({
      project_id: "shoku",
    });

    expect(result.isError).toBe(false);
    expect(memberships.getProjectMemberships).toHaveBeenCalledWith("shoku", {
      limit: 25,
      offset: 0,
    });
    expect(result.content[0].text).toContain(
      "<user><id>1</id><name>Admin</name></user>",
    );
    expect(result.content[0].text).toContain(
      "<role><id>3</id><name>admin</name></role>",
    );
  });

  it("list_project_memberships shows a group membership", async () => {
    memberships.getProjectMemberships.mockResolvedValueOnce({
      memberships: [
        {
          ...membership,
          user: undefined,
          group: { id: 20, name: "Developers" },
        },
      ],
      total_count: 1,
      offset: 0,
      limit: 25,
    });

    const result = await handlers.list_project_memberships({ project_id: 27 });

    expect(result.content[0].text).toContain(
      "<group><id>20</id><name>Developers</name></group>",
    );
  });

  it("create_project_membership adds a user with roles", async () => {
    memberships.createProjectMembership.mockResolvedValueOnce({ membership });

    const result = await handlers.create_project_membership({
      project_id: "shoku",
      user_id: 1,
      role_ids: [3],
    });

    expect(result.isError).toBe(false);
    expect(memberships.createProjectMembership).toHaveBeenCalledWith("shoku", {
      user_id: 1,
      role_ids: [3],
    });
    expect(result.content[0].text).toContain(
      "Membership 74 was successfully created.",
    );
  });

  it.each([
    [{ project_id: "shoku", user_id: 1 }, "role_ids"],
    [{ project_id: "shoku", user_id: 1, role_ids: [] }, "role_ids"],
    [{ project_id: "shoku", user_id: 1, role_ids: ["x"] }, "role_ids"],
    [{ project_id: "shoku", role_ids: [3] }, "user_id"],
    [{ project_id: "../x", user_id: 1, role_ids: [3] }, "Invalid project id"],
  ])("create_project_membership rejects %p", async (args, message) => {
    const result = await handlers.create_project_membership(args);

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Input Error");
    expect(result.content[0].text).toContain(message);
    expect(memberships.createProjectMembership).not.toHaveBeenCalled();
  });

  it("delete_project_membership removes a membership by its ID", async () => {
    memberships.deleteMembership.mockResolvedValueOnce();

    const result = await handlers.delete_project_membership({
      membership_id: 74,
    });

    expect(result.isError).toBe(false);
    expect(memberships.deleteMembership).toHaveBeenCalledWith(74);
  });

  it("delete_project_membership requires a membership ID", async () => {
    const result = await handlers.delete_project_membership({});

    expect(result.isError).toBe(true);
    expect(memberships.deleteMembership).not.toHaveBeenCalled();
  });

  it("list_roles lists the roles", async () => {
    memberships.getRoles.mockResolvedValueOnce({
      roles: [
        { id: 3, name: "admin" },
        { id: 4, name: "normal" },
      ],
    });

    const result = await handlers.list_roles();

    expect(result.isError).toBe(false);
    expect(result.content[0].text).toContain(
      "<role><id>4</id><name>normal</name></role>",
    );
  });

  it("reports an API failure as an API error", async () => {
    memberships.getRoles.mockRejectedValueOnce(new Error("403 Forbidden"));

    const result = await handlers.list_roles();

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe("API Error: 403 Forbidden");
  });
});
