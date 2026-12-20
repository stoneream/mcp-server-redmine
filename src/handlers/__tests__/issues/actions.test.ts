import { jest, expect, describe, it, beforeEach } from "@jest/globals";
import type { Mock } from "jest-mock";
import { createIssuesHandlers } from "../../issues.js";
import { HandlerContext } from "../../types.js";
import { IssuesClient } from "../../../lib/client/issues.js";
import { mockResponse } from "../../../lib/__tests__/helpers/mocks.js";
import * as fixtures from "../../../lib/__tests__/helpers/fixtures.js";
import { parseUrl } from "../../../lib/__tests__/helpers/url.js";
import type { RedmineIssue } from "../../../lib/types/index.js";

type Issues = HandlerContext["client"]["issues"];

// REDMINE_HOST is set to https://test-redmine.example.com in helpers/setup.ts
const host = "https://test-redmine.example.com";

describe("issue handlers", () => {
  let handlers: ReturnType<typeof createIssuesHandlers>;
  let issues: {
    getIssues: Mock<Issues["getIssues"]>;
    getIssue: Mock<Issues["getIssue"]>;
    deleteIssue: Mock<Issues["deleteIssue"]>;
    addWatcher: Mock<Issues["addWatcher"]>;
    removeWatcher: Mock<Issues["removeWatcher"]>;
    getIssueStatuses: Mock<Issues["getIssueStatuses"]>;
  };

  beforeEach(() => {
    issues = {
      getIssues: jest.fn<Issues["getIssues"]>(),
      getIssue: jest.fn<Issues["getIssue"]>(),
      deleteIssue: jest.fn<Issues["deleteIssue"]>(),
      addWatcher: jest.fn<Issues["addWatcher"]>(),
      removeWatcher: jest.fn<Issues["removeWatcher"]>(),
      getIssueStatuses: jest.fn<Issues["getIssueStatuses"]>(),
    };
    handlers = createIssuesHandlers({
      client: { issues } as unknown as HandlerContext["client"],
      config: {
        redmine: { apiKey: "test-key", host },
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

  it("delete_issue deletes an issue", async () => {
    issues.deleteIssue.mockResolvedValueOnce();

    const result = await handlers.delete_issue({ id: 412 });

    expect(result.isError).toBe(false);
    expect(issues.deleteIssue).toHaveBeenCalledWith(412);
    expect(result.content[0].text).toContain(
      "Redmine issue #412 was successfully deleted.",
    );
  });

  it.each([{}, { id: 0 }, { id: 1.5 }, { id: "abc" }])(
    "delete_issue rejects %p",
    async (args) => {
      const result = await handlers.delete_issue(args);

      expect(result.isError).toBe(true);
      expect(issues.deleteIssue).not.toHaveBeenCalled();
    },
  );

  it("add_issue_watcher and remove_issue_watcher change the watchers", async () => {
    issues.addWatcher.mockResolvedValueOnce();
    issues.removeWatcher.mockResolvedValueOnce();

    const added = await handlers.add_issue_watcher({
      issue_id: 412,
      user_id: 7,
    });
    const removed = await handlers.remove_issue_watcher({
      issue_id: 412,
      user_id: 7,
    });

    expect(added.isError).toBe(false);
    expect(removed.isError).toBe(false);
    expect(issues.addWatcher).toHaveBeenCalledWith(412, 7);
    expect(issues.removeWatcher).toHaveBeenCalledWith(412, 7);
    expect(added.content[0].text).toContain(`${host}/issues/412`);
  });

  it("add_issue_watcher requires a user ID", async () => {
    const result = await handlers.add_issue_watcher({ issue_id: 412 });

    expect(result.isError).toBe(true);
    expect(issues.addWatcher).not.toHaveBeenCalled();
  });

  it("list_issue_statuses lists the statuses", async () => {
    issues.getIssueStatuses.mockResolvedValueOnce({
      issue_statuses: [
        { id: 1, name: "OPEN", is_closed: false },
        { id: 5, name: "CANCEL", is_closed: true },
      ],
    });

    const result = await handlers.list_issue_statuses();

    expect(result.isError).toBe(false);
    expect(result.content[0].text).toMatch(
      /<id>5<\/id>\s*<name>CANCEL<\/name>\s*<is_closed>true<\/is_closed>/,
    );
  });

  it("list_issues filters by text in the subject", async () => {
    issues.getIssues.mockResolvedValueOnce({
      issues: [],
      total_count: 0,
      offset: 0,
      limit: 25,
    });

    await handlers.list_issues({ subject: "[shoku]" });

    expect(issues.getIssues).toHaveBeenCalledWith(
      expect.objectContaining({ subject: "~[shoku]" }),
    );
  });

  it("list_issues filters by a status ID", async () => {
    issues.getIssues.mockResolvedValueOnce({
      issues: [],
      total_count: 0,
      offset: 0,
      limit: 25,
    });

    await handlers.list_issues({ status_id: "5" });

    expect(issues.getIssues).toHaveBeenCalledWith(
      expect.objectContaining({ status_id: 5 }),
    );
  });

  it.each(["0", "0x10", "cancel"])(
    "list_issues rejects the status_id %p",
    async (status_id) => {
      const result = await handlers.list_issues({ status_id });

      expect(result.isError).toBe(true);
      expect(issues.getIssues).not.toHaveBeenCalled();
    },
  );

  it.each(["", "a".repeat(256)])(
    "list_issues rejects a subject of length %#",
    async (subject) => {
      const result = await handlers.list_issues({ subject });

      expect(result.isError).toBe(true);
      expect(issues.getIssues).not.toHaveBeenCalled();
    },
  );

  it("get_issue shows watchers, relations, subtasks and attachments", async () => {
    const issue = {
      ...fixtures.singleIssueResponse.issue,
      id: 412,
      watchers: [{ id: 7, name: "Watcher" }],
      relations: [
        {
          id: 1,
          issue_id: 412,
          issue_to_id: 413,
          relation_type: "relates",
          delay: null,
        },
      ],
      children: [
        { id: 415, tracker: { id: 1, name: "Task" }, subject: "Sub task" },
      ],
      attachments: [
        {
          id: 9,
          filename: "a&b.png",
          filesize: 10,
          content_url: `${host}/attachments/download/9/a.png`,
        },
      ],
    } as unknown as RedmineIssue;
    issues.getIssue.mockResolvedValueOnce({ issue });

    const result = await handlers.get_issue({
      id: 412,
      include: "watchers,relations,children,attachments",
    });
    const text = result.content[0].text;

    expect(text).toContain("<watcher><id>7</id><name>Watcher</name></watcher>");
    expect(text).toContain(
      `<related_issue_url>${host}/issues/413</related_issue_url>`,
    );
    expect(text).toContain(`<url>${host}/issues/415</url>`);
    expect(text).toContain("<subject>Sub task</subject>");
    expect(text).toContain("<filename>a&amp;b.png</filename>");
  });
});

describe("IssuesClient", () => {
  let mockFetch: Mock;

  beforeEach(() => {
    mockFetch = jest.spyOn(global, "fetch") as Mock;
    mockFetch.mockReset();
  });

  it("getIssue keeps watchers, subtasks, attachments and the version", async () => {
    const issue = {
      ...fixtures.singleIssueResponse.issue,
      fixed_version: { id: 2, name: "v1.0" },
      watchers: [{ id: 7, name: "Watcher" }],
      children: [{ id: 415, tracker: { id: 1, name: "Task" }, subject: "S" }],
      attachments: [{ id: 9, filename: "a.png" }],
    };
    mockFetch.mockImplementationOnce(() => mockResponse({ issue }));

    const result = await new IssuesClient().getIssue(1, {
      include: "watchers,children,attachments",
    });

    expect(result.issue.fixed_version).toEqual({ id: 2, name: "v1.0" });
    expect(result.issue.watchers).toEqual([{ id: 7, name: "Watcher" }]);
    expect(result.issue.children?.[0].id).toBe(415);
    expect(result.issue.attachments?.[0].filename).toBe("a.png");
  });

  it("getIssues sends the subject filter", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse(fixtures.issueListResponse),
    );

    await new IssuesClient().getIssues({ subject: "~[shoku]" });

    const [url] = mockFetch.mock.calls[0] as [string];
    expect(parseUrl(url).params.subject).toBe("~[shoku]");
  });

  it("getIssueStatuses fetches the status list", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse({ issue_statuses: [{ id: 1, name: "OPEN" }] }),
    );

    const result = await new IssuesClient().getIssueStatuses();

    const [url] = mockFetch.mock.calls[0] as [string];
    expect(new URL(url).pathname).toBe("/issue_statuses.json");
    expect(result.issue_statuses[0].name).toBe("OPEN");
  });
});
