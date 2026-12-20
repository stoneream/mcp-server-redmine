import config from "../lib/config.js";

// Built the same way as API request URLs (see lib/client/base.ts)
function redmineUrl(path: string): string {
  return new URL(path, config.redmine.host).toString();
}

/**
 * Web URL of a Redmine issue, e.g. https://redmine.example.com/issues/123
 */
export function issueUrl(id: number | string): string {
  return redmineUrl(`issues/${encodeURIComponent(String(id))}`);
}

/**
 * Web URL of a Redmine project, e.g. https://redmine.example.com/projects/my-project
 */
export function projectUrl(identifier: string): string {
  return redmineUrl(`projects/${encodeURIComponent(identifier)}`);
}
