import { jest, expect, describe, it, beforeEach } from "@jest/globals";
import type { Mock } from "jest-mock";
import { RedmineClient } from "../../../lib/client/index.js";
import { mockResponse } from "../../../lib/__tests__/helpers/mocks.js";
import * as fixtures from "../../../lib/__tests__/helpers/fixtures.js";
import { createUserHandlers } from "../../users.js";
import { assertMcpToolResponse } from "../../../lib/__tests__/helpers/mcp.js";
import config from "../../../lib/config.js";

// Redmine は管理者や本人に対して api_key を返す。ツールの出力は LLM の文脈に入り、
// プロンプトインジェクションで外部へ書き出され得るため、どの経路でも含めてはならない。
const API_KEYS = fixtures.userListResponse.users.map((u) => u.api_key);

function expectNoApiKey(text: string) {
  expect(text).not.toContain("api_key");
  for (const key of API_KEYS) {
    expect(text).not.toContain(key);
  }
}

describe("user tools never expose api_key", () => {
  let mockFetch: Mock;
  let handlers: ReturnType<typeof createUserHandlers>;

  beforeEach(() => {
    mockFetch = jest.spyOn(global, "fetch") as Mock;
    mockFetch.mockReset();
    handlers = createUserHandlers({
      client: new RedmineClient(),
      config,
      logger: {
        info: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn(),
      },
    });
  });

  it("show_user (current user) omits api_key", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse(fixtures.singleUserResponse),
    );

    const response = await handlers.show_user({ id: "current" });

    assertMcpToolResponse(response);
    expect(response.isError).toBe(false);
    expect(response.content[0].text).toContain("<login>jsmith</login>");
    expectNoApiKey(response.content[0].text);
  });

  it("show_user (another user, admin key) omits api_key", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse({ user: fixtures.userListResponse.users[1] }),
    );

    const response = await handlers.show_user({ id: 2 });

    assertMcpToolResponse(response);
    expect(response.isError).toBe(false);
    expectNoApiKey(response.content[0].text);
  });

  it("show_user with includes omits api_key", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse(fixtures.singleUserWithIncludesResponse),
    );

    const response = await handlers.show_user({
      id: 1,
      include: "memberships,groups",
    });

    assertMcpToolResponse(response);
    expect(response.isError).toBe(false);
    expectNoApiKey(response.content[0].text);
  });

  it("list_users omits api_key", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse(fixtures.userListResponse),
    );

    const response = await handlers.list_users({});

    assertMcpToolResponse(response);
    expect(response.isError).toBe(false);
    expectNoApiKey(response.content[0].text);
  });

  it("create_user omits api_key from the created user", async () => {
    mockFetch.mockImplementationOnce(() =>
      mockResponse(fixtures.singleUserResponse, { status: 201 }),
    );

    const response = await handlers.create_user({
      login: "jsmith",
      firstname: "John",
      lastname: "Smith",
      mail: "john@example.com",
      generate_password: true,
    });

    assertMcpToolResponse(response);
    expect(response.isError).toBe(false);
    expectNoApiKey(response.content[0].text);
  });
});
