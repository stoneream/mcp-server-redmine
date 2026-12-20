import { jest, expect, describe, it, beforeEach } from "@jest/globals";
import type { Mock } from "jest-mock";
import { IssuesClient } from "../../client/issues.js";
import { ProjectsClient } from "../../client/projects.js";
import { TimeEntriesClient } from "../../client/time_entries.js";
import { UsersClient } from "../../client/users.js";
import { mockResponse } from "../helpers/mocks.js";
import * as fixtures from "../helpers/fixtures.js";

// Redmine answers a successful PUT with 204 No Content and no body
const noContent = () => Promise.resolve(new Response(null, { status: 204 }));

function calls(mockFetch: Mock): [string, string][] {
  return mockFetch.mock.calls.map((call) => {
    const [url, init] = call as [string, RequestInit];
    return [init.method ?? "GET", new URL(url).pathname];
  });
}

describe("update methods when Redmine returns 204 No Content", () => {
  let mockFetch: Mock;

  beforeEach(() => {
    mockFetch = jest.spyOn(global, "fetch") as Mock;
    mockFetch.mockReset();
  });

  it("updateIssue fetches the updated issue", async () => {
    const id = fixtures.singleIssueResponse.issue.id;
    mockFetch
      .mockImplementationOnce(noContent)
      .mockImplementationOnce(() => mockResponse(fixtures.singleIssueResponse));

    const result = await new IssuesClient().updateIssue(id, { status_id: 5 });

    expect(calls(mockFetch)).toEqual([
      ["PUT", `/issues/${id}.json`],
      ["GET", `/issues/${id}.json`],
    ]);
    expect(result.issue.id).toBe(id);
  });

  it("updateProject fetches the updated project by the same id or key", async () => {
    const { identifier } = fixtures.singleProjectResponse.project;
    mockFetch
      .mockImplementationOnce(noContent)
      .mockImplementationOnce(() =>
        mockResponse(fixtures.singleProjectResponse),
      );

    const result = await new ProjectsClient().updateProject(identifier, {
      tracker_ids: [1],
    });

    expect(calls(mockFetch)).toEqual([
      ["PUT", `/projects/${identifier}.json`],
      ["GET", `/projects/${identifier}.json`],
    ]);
    expect(result.project.identifier).toBe(identifier);
  });

  it("updateTimeEntry fetches the updated time entry", async () => {
    const id = fixtures.singleTimeEntryResponse.time_entry.id;
    mockFetch
      .mockImplementationOnce(noContent)
      .mockImplementationOnce(() =>
        mockResponse(fixtures.singleTimeEntryResponse),
      );

    const result = await new TimeEntriesClient().updateTimeEntry(id, {
      hours: 2,
    });

    expect(calls(mockFetch)).toEqual([
      ["PUT", `/time_entries/${id}.json`],
      ["GET", `/time_entries/${id}.json`],
    ]);
    expect(result.time_entry.id).toBe(id);
  });

  it("updateUser fetches the updated user", async () => {
    const id = fixtures.singleUserResponse.user.id;
    mockFetch
      .mockImplementationOnce(noContent)
      .mockImplementationOnce(() => mockResponse(fixtures.singleUserResponse));

    const result = await new UsersClient().updateUser(id, {
      firstname: "Updated",
    });

    expect(calls(mockFetch)).toEqual([
      ["PUT", `/users/${id}.json`],
      ["GET", `/users/${id}.json`],
    ]);
    expect(result.user.id).toBe(id);
  });

  it("uses the response body when Redmine returns the updated resource", async () => {
    const id = fixtures.singleIssueResponse.issue.id;
    mockFetch.mockImplementationOnce(() =>
      mockResponse(fixtures.singleIssueResponse),
    );

    const result = await new IssuesClient().updateIssue(id, { status_id: 5 });

    expect(calls(mockFetch)).toEqual([["PUT", `/issues/${id}.json`]]);
    expect(result.issue.id).toBe(id);
  });
});
