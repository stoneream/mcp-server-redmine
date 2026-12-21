import { jest, expect, describe, it, beforeEach } from "@jest/globals";
import type { Mock } from "jest-mock";
import { MembershipsClient } from "../../client/memberships.js";
import { mockResponse } from "../helpers/mocks.js";

function request(mockFetch: Mock, index = 0) {
  const [url, init] = mockFetch.mock.calls[index] as [string, RequestInit];
  const parsed = new URL(url);
  return {
    method: init.method,
    path: parsed.pathname,
    query: Object.fromEntries(parsed.searchParams),
    body: init.body ? JSON.parse(String(init.body)) : undefined,
  };
}

describe("MembershipsClient", () => {
  let client: MembershipsClient;
  let mockFetch: Mock;

  beforeEach(() => {
    client = new MembershipsClient();
    mockFetch = jest.spyOn(global, "fetch") as Mock;
    mockFetch.mockReset();
  });

  it("lists the memberships of a project", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse({ memberships: [], total_count: 0, offset: 0, limit: 25 }),
    );

    await client.getProjectMemberships("shoku", { limit: 25, offset: 0 });

    expect(request(mockFetch)).toMatchObject({
      method: "GET",
      path: "/projects/shoku/memberships.json",
      query: { limit: "25", offset: "0" },
    });
  });

  it("adds a membership", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse({ membership: { id: 74 } }, { status: 201 }),
    );

    const result = await client.createProjectMembership("shoku", {
      user_id: 1,
      role_ids: [3],
    });

    expect(request(mockFetch)).toMatchObject({
      method: "POST",
      path: "/projects/shoku/memberships.json",
      body: { membership: { user_id: 1, role_ids: [3] } },
    });
    expect(result.membership.id).toBe(74);
  });

  it("removes a membership", async () => {
    mockFetch.mockImplementationOnce(() =>
      Promise.resolve(new Response(null, { status: 204 })),
    );

    await client.deleteMembership(74);

    expect(request(mockFetch)).toMatchObject({
      method: "DELETE",
      path: "/memberships/74.json",
    });
  });

  it("lists the roles", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse({ roles: [{ id: 3, name: "admin" }] }),
    );

    const result = await client.getRoles();

    expect(request(mockFetch)).toMatchObject({
      method: "GET",
      path: "/roles.json",
    });
    expect(result.roles).toEqual([{ id: 3, name: "admin" }]);
  });
});
