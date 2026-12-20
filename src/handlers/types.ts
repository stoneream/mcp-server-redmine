import type { RedmineClient } from "../lib/client/index.js";
import type { Config } from "../lib/config.js";

/**
 * Simple logger interface for testing
 */
export interface Logger {
  info(message: string, ...args: unknown[]): void;
  error(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  debug(message: string, ...args: unknown[]): void;
}

/**
 * Response content type for each tool
 */
export type ToolResponse = {
  content: Array<{
    type: string;
    text: string;
  }>;
  isError: boolean;
};

/**
 * Handler context containing required dependencies
 */
export interface HandlerContext {
  client: RedmineClient;
  config: Config;
  logger: Logger; // loggerプロパティを追加
}

/**
 * Custom validation error
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/**
 * Extract and validate pagination parameters
 * @throws {ValidationError} if parameters are invalid
 */
export function extractPaginationParams(
  args: Record<string, unknown>,
): PaginationParams {
  const params: PaginationParams = {
    limit: 25, // Set default value explicitly
    offset: 0,
  };

  // Validate limit
  if ("limit" in args) {
    const limit = Number(args.limit);
    if (isNaN(limit)) {
      throw new ValidationError(
        `Invalid limit value: ${args.limit} (must be a number)`,
      );
    }
    if (limit <= 0) {
      throw new ValidationError(
        `Invalid limit value: ${limit} (must be greater than 0)`,
      );
    }
    if (limit > 100) {
      throw new ValidationError(
        `Invalid limit value: ${limit} (must not exceed 100)`,
      );
    }
    params.limit = limit;
  }

  // Validate offset
  if ("offset" in args) {
    const offset = Number(args.offset);
    if (isNaN(offset)) {
      throw new ValidationError(
        `Invalid offset value: ${args.offset} (must be a number)`,
      );
    }
    if (offset < 0) {
      throw new ValidationError(
        `Invalid offset value: ${offset} (must not be negative)`,
      );
    }
    params.offset = offset;
  }

  return params;
}

/**
 * Convert value to number, throw error if invalid
 */
export function asNumber(value: unknown): number {
  const num = Number(value);
  if (isNaN(num)) {
    throw new ValidationError(`Invalid number value: ${value}`);
  }
  return num;
}

/**
 * Convert value to string and validate as number if needed
 * @param value The value to convert
 * @param allowSpecial Optional array of special string values to allow (e.g., ["current", "me"])
 * @returns The original string if it's a special value, or converts to string if it's a valid number
 */
export function asNumberOrSpecial(
  value: unknown,
  allowSpecial: string[] = [],
): string {
  if (typeof value === "string") {
    if (allowSpecial.includes(value)) {
      return value;
    }
  }
  const num = Number(value);
  if (isNaN(num)) {
    throw new ValidationError(
      `Invalid value: ${value} (must be a number or one of: ${allowSpecial.join(", ")})`,
    );
  }
  return String(num);
}

/**
 * Validate a required ID given as a positive integer
 * @param value The value to validate
 * @param name The argument name, used in the error message
 * @returns The ID as a number
 */
export function asPositiveInteger(value: unknown, name: string): number {
  // Strings must be plain decimal digits, so that "0x10" or "1e3" is refused
  const num =
    typeof value === "string" && /^[1-9][0-9]*$/.test(value)
      ? Number(value)
      : value;
  if (typeof num !== "number" || !Number.isSafeInteger(num) || num <= 0) {
    throw new ValidationError(
      `${name} is required and must be a positive integer`,
    );
  }
  return num;
}

// Characters Redmine allows in a project identifier, also matching numeric IDs
const PROJECT_ID_OR_IDENTIFIER_PATTERN = /^[a-z0-9][a-z0-9_-]*$/;
// Redmine's limit on the length of a project identifier
const PROJECT_IDENTIFIER_MAX_LENGTH = 100;

/**
 * Validate a project reference given as a numeric ID or an identifier (key)
 * @param value The value to validate, e.g. 22, "22" or "diary-generator"
 * @returns The value as a string, safe to embed in a request path
 */
export function asProjectIdOrIdentifier(value: unknown): string {
  if (typeof value === "number") {
    if (Number.isSafeInteger(value) && value > 0) {
      return String(value);
    }
  } else if (
    typeof value === "string" &&
    value.length <= PROJECT_IDENTIFIER_MAX_LENGTH &&
    PROJECT_ID_OR_IDENTIFIER_PATTERN.test(value)
  ) {
    return value;
  }
  throw new ValidationError(
    `Invalid project id: ${value} (must be a numeric ID or a project key such as "my-project")`,
  );
}

/**
 * Pagination parameters interface
 */
export interface PaginationParams {
  limit: number;
  offset: number;
}
