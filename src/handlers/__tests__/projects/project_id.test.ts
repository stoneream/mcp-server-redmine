import { jest, expect, describe, it, beforeEach } from "@jest/globals";
import type { Mock } from "jest-mock";
import { createProjectsHandlers } from "../../projects.js";
import {
  HandlerContext,
  asPositiveInteger,
  asProjectIdOrIdentifier,
} from "../../types.js";
import { RedmineProject } from "../../../lib/types/index.js";

type ProjectsClient = HandlerContext["client"]["projects"];

const project: RedmineProject = {
  id: 22,
  name: "diary-generator",
  identifier: "diary-generator",
  description: null,
  homepage: "",
  status: 1,
  is_public: false,
  created_on: "2026-08-17T10:55:28Z",
  updated_on: "2026-08-17T10:55:28Z",
};

describe("asProjectIdOrIdentifier", () => {
  it.each([
    [22, "22"],
    ["22", "22"],
    ["diary-generator", "diary-generator"],
    ["my_project2", "my_project2"],
  ])("accepts %p", (value, expected) => {
    expect(asProjectIdOrIdentifier(value)).toBe(expected);
  });

  it("accepts a key of up to 100 characters", () => {
    const key = "a".repeat(100);

    expect(asProjectIdOrIdentifier(key)).toBe(key);
  });

  it.each([
    0,
    -1,
    1.5,
    2 ** 53,
    "",
    "../users",
    "a/b",
    "Project",
    "-x",
    "a".repeat(101),
    null,
    {},
  ])("rejects %p", (value) => {
    expect(() => asProjectIdOrIdentifier(value)).toThrow("Invalid project id");
  });
});

describe("asPositiveInteger", () => {
  it.each([
    [12, 12],
    ["12", 12],
  ])("accepts %p", (value, expected) => {
    expect(asPositiveInteger(value, "id")).toBe(expected);
  });

  it.each([
    0,
    -1,
    1.5,
    2 ** 53,
    "0",
    "0x10",
    "1e3",
    " 12",
    "12abc",
    "",
    null,
    undefined,
    [1],
  ])("rejects %p", (value) => {
    expect(() => asPositiveInteger(value, "id")).toThrow(
      "id is required and must be a positive integer",
    );
  });
});

describe("project handlers with a project key", () => {
  let handlers: ReturnType<typeof createProjectsHandlers>;
  let projects: {
    getProject: Mock<ProjectsClient["getProject"]>;
    updateProject: Mock<ProjectsClient["updateProject"]>;
    archiveProject: Mock<ProjectsClient["archiveProject"]>;
    unarchiveProject: Mock<ProjectsClient["unarchiveProject"]>;
    deleteProject: Mock<ProjectsClient["deleteProject"]>;
  };

  beforeEach(() => {
    projects = {
      getProject: jest.fn<ProjectsClient["getProject"]>(),
      updateProject: jest.fn<ProjectsClient["updateProject"]>(),
      archiveProject: jest.fn<ProjectsClient["archiveProject"]>(),
      unarchiveProject: jest.fn<ProjectsClient["unarchiveProject"]>(),
      deleteProject: jest.fn<ProjectsClient["deleteProject"]>(),
    };
    const context = {
      client: { projects } as unknown as HandlerContext["client"],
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
    } as HandlerContext;
    handlers = createProjectsHandlers(context);
  });

  it("show_project fetches a project by key", async () => {
    projects.getProject.mockResolvedValueOnce({ project });

    const result = await handlers.show_project({ id: "diary-generator" });

    expect(result.isError).toBe(false);
    expect(projects.getProject).toHaveBeenCalledWith(
      "diary-generator",
      undefined,
    );
    expect(result.content[0].text).toContain(
      "<identifier>diary-generator</identifier>",
    );
  });

  it("show_project still fetches a project by numeric ID", async () => {
    projects.getProject.mockResolvedValueOnce({ project });

    const result = await handlers.show_project({ id: 22 });

    expect(result.isError).toBe(false);
    expect(projects.getProject).toHaveBeenCalledWith("22", undefined);
  });

  it("show_project rejects a value that is not an ID or key", async () => {
    const result = await handlers.show_project({ id: "../users" });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Input Error");
    expect(projects.getProject).not.toHaveBeenCalled();
  });

  it("update_project updates a project by key", async () => {
    projects.updateProject.mockResolvedValueOnce({ project });

    const result = await handlers.update_project({
      id: "diary-generator",
      name: "diary-generator",
    });

    expect(result.isError).toBe(false);
    expect(projects.updateProject).toHaveBeenCalledWith("diary-generator", {
      name: "diary-generator",
    });
  });

  it("archive_project, unarchive_project and delete_project accept a key", async () => {
    projects.archiveProject.mockResolvedValueOnce();
    projects.unarchiveProject.mockResolvedValueOnce();
    projects.deleteProject.mockResolvedValueOnce();

    const results = [
      await handlers.archive_project({ id: "diary-generator" }),
      await handlers.unarchive_project({ id: "diary-generator" }),
      await handlers.delete_project({ id: "diary-generator" }),
    ];

    expect(results.every((r) => r.isError === false)).toBe(true);
    expect(projects.archiveProject).toHaveBeenCalledWith("diary-generator");
    expect(projects.unarchiveProject).toHaveBeenCalledWith("diary-generator");
    expect(projects.deleteProject).toHaveBeenCalledWith("diary-generator");
  });
});
