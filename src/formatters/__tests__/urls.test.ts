import { expect, describe, it } from "@jest/globals";
import { issueUrl, projectUrl } from "../urls.js";
import {
  formatIssue,
  formatIssueResult,
  formatProject,
  formatTimeEntry,
} from "../index.js";
import * as fixtures from "../../lib/__tests__/helpers/fixtures.js";
import type {
  RedmineIssue,
  RedmineProject,
  RedmineTimeEntry,
} from "../../lib/types/index.js";

// REDMINE_HOST is set to https://test-redmine.example.com in helpers/setup.ts
const host = "https://test-redmine.example.com";
const issue = fixtures.singleIssueResponse.issue as unknown as RedmineIssue;
const project = fixtures.singleProjectResponse
  .project as unknown as RedmineProject;
const timeEntry = fixtures.singleTimeEntryResponse
  .time_entry as unknown as RedmineTimeEntry;

describe("Redmine web URLs", () => {
  it("builds issue and project URLs from REDMINE_HOST", () => {
    expect(issueUrl(406)).toBe(`${host}/issues/406`);
    expect(projectUrl("discord-redmine-bridge")).toBe(
      `${host}/projects/discord-redmine-bridge`,
    );
  });

  it("formatIssue includes the issue URL", () => {
    expect(formatIssue(issue)).toContain(
      `<url>${host}/issues/${issue.id}</url>`,
    );
  });

  it("formatIssueResult names the issue as a Redmine issue with its URL", () => {
    const text = formatIssueResult(issue, "created");

    expect(text).toContain(
      `Redmine issue #${issue.id} was successfully created: ${host}/issues/${issue.id}`,
    );
  });

  it("formatProject includes the project URL", () => {
    expect(formatProject(project)).toContain(
      `<url>${host}/projects/${project.identifier}</url>`,
    );
  });

  it("formatTimeEntry includes the URL of its issue", () => {
    expect(formatTimeEntry(timeEntry)).toContain(
      `<url>${host}/issues/${timeEntry.issue?.id}</url>`,
    );
  });
});
