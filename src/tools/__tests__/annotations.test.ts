import { expect, describe, it } from "@jest/globals";
import { listTools } from "../list.js";
import { TOOL_ANNOTATIONS, withAnnotations } from "../annotations.js";

const tools = listTools();
const names = tools.map((t) => t.name);

describe("tool annotations", () => {
  it("classifies every tool, and only tools that exist", () => {
    expect(names.filter((name) => !(name in TOOL_ANNOTATIONS))).toEqual([]);
    expect(
      Object.keys(TOOL_ANNOTATIONS).filter((name) => !names.includes(name)),
    ).toEqual([]);
  });

  it("marks only list, get and show tools as read-only", () => {
    const readOnly = tools
      .filter((t) => t.annotations?.readOnlyHint === true)
      .map((t) => t.name);

    expect(readOnly.sort()).toEqual(
      names.filter((name) => /^(list|get|show)_/.test(name)).sort(),
    );
  });

  it.each([
    "delete_issue",
    "delete_project",
    "delete_time_entry",
    "delete_user",
    "remove_issue_watcher",
    "create_project_membership",
    "delete_project_membership",
    "create_user",
    "update_user",
    "create_project",
    "update_project",
  ])("marks %s as destructive", (name) => {
    const tool = tools.find((t) => t.name === name);

    expect(tool?.annotations).toMatchObject({
      readOnlyHint: false,
      destructiveHint: true,
    });
  });

  it("treats a tool missing from the table as one that changes data", () => {
    const tool = withAnnotations({
      name: "some_new_tool",
      inputSchema: { type: "object" },
    });

    expect(tool.annotations).toMatchObject({
      readOnlyHint: false,
      destructiveHint: true,
    });
  });
});
