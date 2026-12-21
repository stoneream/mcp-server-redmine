import { jest, expect, describe, it, beforeEach } from "@jest/globals";
import type { Mock } from "jest-mock";
import { createTimeEntriesHandlers } from "../../time_entries.js";
import { HandlerContext } from "../../types.js";
import * as fixtures from "../../../lib/__tests__/helpers/fixtures.js";
import type { RedmineTimeEntry } from "../../../lib/types/index.js";

type TimeEntriesClient = HandlerContext["client"]["timeEntries"];

const timeEntry = fixtures.singleTimeEntryResponse
  .time_entry as unknown as RedmineTimeEntry;

describe("time entry handlers with a project key", () => {
  let handlers: ReturnType<typeof createTimeEntriesHandlers>;
  let timeEntries: {
    getTimeEntries: Mock<TimeEntriesClient["getTimeEntries"]>;
    createTimeEntry: Mock<TimeEntriesClient["createTimeEntry"]>;
  };

  beforeEach(() => {
    timeEntries = {
      getTimeEntries: jest.fn<TimeEntriesClient["getTimeEntries"]>(),
      createTimeEntry: jest.fn<TimeEntriesClient["createTimeEntry"]>(),
    };
    handlers = createTimeEntriesHandlers({
      client: { timeEntries } as unknown as HandlerContext["client"],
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

  it("list_time_entries filters by project key", async () => {
    timeEntries.getTimeEntries.mockResolvedValueOnce({
      time_entries: [timeEntry],
      total_count: 1,
      offset: 0,
      limit: 10,
    });

    const result = await handlers.list_time_entries({ project_id: "shoku" });

    expect(result.isError).toBe(false);
    expect(timeEntries.getTimeEntries).toHaveBeenCalledWith(
      expect.objectContaining({ project_id: "shoku" }),
    );
  });

  it("create_time_entry_for_project records against a project key", async () => {
    timeEntries.createTimeEntry.mockResolvedValueOnce({
      time_entry: timeEntry,
    });

    const result = await handlers.create_time_entry_for_project({
      project_id: "shoku",
      hours: 1,
      activity_id: 9,
    });

    expect(result.isError).toBe(false);
    expect(timeEntries.createTimeEntry).toHaveBeenCalledWith(
      expect.objectContaining({ project_id: "shoku" }),
    );
  });

  it("rejects a project_id that is not an ID or key", async () => {
    const result = await handlers.list_time_entries({ project_id: "../x" });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Invalid project id");
    expect(timeEntries.getTimeEntries).not.toHaveBeenCalled();
  });
});
