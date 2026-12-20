import type {
  RedmineApiResponse,
  RedmineIssue,
  RedmineIssueStatus,
} from "../lib/types/index.js";
import { issueUrl } from "./urls.js";

/**
 * Escape XML special characters
 */
function escapeXml(unsafe: string | null | undefined): string {
  if (unsafe === null || unsafe === undefined) {
    return "";
  }
  return unsafe
    .replace(/[&]/g, "&amp;")
    .replace(/[<]/g, "&lt;")
    .replace(/[>]/g, "&gt;")
    .replace(/["]/g, "&quot;")
    .replace(/[']/g, "&apos;");
}

/**
 * Format custom fields
 */
function formatCustomFields(
  fields: Array<{ id: number; name: string; value: string | string[] | null }>,
) {
  return `
  <custom_fields>
    ${fields
      .map(
        (field) => `
    <field>
      <id>${field.id}</id>
      <name>${escapeXml(field.name)}</name>
      <value>${field.value === null || field.value === undefined ? "" : Array.isArray(field.value) ? escapeXml(field.value.join(", ")) : escapeXml(field.value)}</value>
    </field>`,
      )
      .join("")}
  </custom_fields>`;
}

/**
 * Format journal entries (comments and history)
 */
function formatJournals(
  journals: Array<{
    id: number;
    user: { id: number; name: string };
    notes?: string | null;
    private_notes?: boolean;
    created_on: string;
    details?: Array<{
      property: string;
      name: string;
      old_value?: string | null;
      new_value?: string | null;
    }>;
  }>,
) {
  return `
  <journals>
    ${journals
      .map(
        (journal) => `
    <journal>
      <id>${journal.id}</id>
      <user>${escapeXml(journal.user.name)}</user>
      <created_on>${journal.created_on}</created_on>
      ${journal.private_notes ? `<private_notes>true</private_notes>` : ""}
      ${journal.notes !== null && journal.notes !== undefined ? `<notes>${escapeXml(journal.notes)}</notes>` : ""}
      ${
        journal.details && journal.details.length > 0
          ? `
      <details>
        ${journal.details
          .map(
            (detail) => `
        <detail>
          <property>${escapeXml(detail.property)}</property>
          <name>${escapeXml(detail.name)}</name>
          ${detail.old_value !== null && detail.old_value !== undefined ? `<old_value>${escapeXml(detail.old_value)}</old_value>` : ""}
          ${detail.new_value !== null && detail.new_value !== undefined ? `<new_value>${escapeXml(detail.new_value)}</new_value>` : ""}
        </detail>`,
          )
          .join("")}
      </details>`
          : ""
      }
    </journal>`,
      )
      .join("")}
  </journals>`;
}

/**
 * Format the watchers, relations, subtasks and attachments of an issue
 */
function formatIssueAssociations(issue: RedmineIssue): string {
  const parts: string[] = [];
  if (issue.watchers?.length) {
    parts.push(`<watchers>
    ${issue.watchers
      .map(
        (w) =>
          `<watcher><id>${w.id}</id><name>${escapeXml(w.name)}</name></watcher>`,
      )
      .join("\n    ")}
  </watchers>`);
  }
  if (issue.relations?.length) {
    parts.push(`<relations>
    ${issue.relations
      .map((r) => {
        const otherId = r.issue_id === issue.id ? r.issue_to_id : r.issue_id;
        return `<relation>
      <id>${r.id}</id>
      <relation_type>${escapeXml(r.relation_type)}</relation_type>
      <issue_id>${r.issue_id}</issue_id>
      <issue_to_id>${r.issue_to_id}</issue_to_id>
      <related_issue_url>${issueUrl(otherId)}</related_issue_url>
      ${r.delay !== null && r.delay !== undefined ? `<delay>${r.delay}</delay>` : ""}
    </relation>`;
      })
      .join("\n    ")}
  </relations>`);
  }
  if (issue.children?.length) {
    parts.push(`<children>
    ${issue.children
      .map(
        (c) => `<child>
      <id>${c.id}</id>
      <url>${issueUrl(c.id)}</url>
      ${c.tracker ? `<tracker>${escapeXml(c.tracker.name)}</tracker>` : ""}
      <subject>${escapeXml(c.subject)}</subject>
    </child>`,
      )
      .join("\n    ")}
  </children>`);
  }
  if (issue.attachments?.length) {
    parts.push(`<attachments>
    ${issue.attachments
      .map(
        (a) => `<attachment>
      <id>${a.id}</id>
      <filename>${escapeXml(a.filename)}</filename>
      ${a.filesize !== undefined ? `<filesize>${a.filesize}</filesize>` : ""}
      ${a.content_type ? `<content_type>${escapeXml(a.content_type)}</content_type>` : ""}
      ${a.description ? `<description>${escapeXml(a.description)}</description>` : ""}
      ${a.content_url ? `<content_url>${escapeXml(a.content_url)}</content_url>` : ""}
      ${a.author ? `<author>${escapeXml(a.author.name)}</author>` : ""}
      ${a.created_on ? `<created_on>${a.created_on}</created_on>` : ""}
    </attachment>`,
      )
      .join("\n    ")}
  </attachments>`);
  }
  return parts.join("\n  ");
}

/**
 * Format a single issue
 */
export function formatIssue(issue: RedmineIssue): string {
  const safeDescription = escapeXml(issue.description);

  return `<issue>
  <id>${issue.id}</id>
  <url>${issueUrl(issue.id)}</url>
  <subject>${escapeXml(issue.subject)}</subject>
  <project>${escapeXml(issue.project?.name)}</project>
  <tracker>${escapeXml(issue.tracker?.name)}</tracker>
  <status>${escapeXml(issue.status?.name)}</status>
  <priority>${escapeXml(issue.priority?.name)}</priority>
  ${issue.author ? `<author>${escapeXml(issue.author?.name)}</author>` : ""}
  ${issue.assigned_to ? `<assigned_to>${escapeXml(issue.assigned_to?.name)}</assigned_to>` : ""}
  ${issue.category ? `<category>${escapeXml(issue.category?.name)}</category>` : ""}
  ${issue.fixed_version ? `<version>${escapeXml(issue.fixed_version?.name)}</version>` : ""}
  ${issue.parent ? `<parent_id>${issue.parent?.id}</parent_id>` : ""}
  ${issue.start_date ? `<start_date>${issue.start_date}</start_date>` : ""}
  ${issue.due_date ? `<due_date>${issue.due_date}</due_date>` : ""}
  ${issue.done_ratio !== undefined ? `<progress>${issue.done_ratio}%</progress>` : ""}
  ${issue.estimated_hours !== undefined ? `<estimated_hours>${issue.estimated_hours}</estimated_hours>` : ""}
  ${issue.spent_hours !== undefined ? `<spent_hours>${issue.spent_hours}</spent_hours>` : ""}
  ${safeDescription ? `<description>${safeDescription}</description>` : ""}
  ${issue.custom_fields?.length ? formatCustomFields(issue.custom_fields) : ""}
  ${issue.journals?.length ? formatJournals(issue.journals) : ""}
  ${formatIssueAssociations(issue)}
  ${issue.created_on ? `<created_on>${issue.created_on}</created_on>` : ""}
  ${issue.updated_on ? `<updated_on>${issue.updated_on}</updated_on>` : ""}
  ${issue.closed_on ? `<closed_on>${issue.closed_on}</closed_on>` : ""}
</issue>`;
}

/**
 * Format list of issues
 */
export function formatIssues(
  response: RedmineApiResponse<RedmineIssue>,
): string {
  // response や response.issues が null/undefined の場合のチェックを追加
  if (
    !response ||
    !response.issues ||
    !Array.isArray(response.issues) ||
    response.issues.length === 0
  ) {
    return '<?xml version="1.0" encoding="UTF-8"?>\n<issues type="array" total_count="0" limit="0" offset="0" />';
  }

  const issues = response.issues.map(formatIssue).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<issues type="array" total_count="${response.total_count || 0}" offset="${response.offset || 0}" limit="${response.limit || 0}">
${issues}
</issues>`;
}

/**
 * Format issue create/update result
 */
export function formatIssueResult(
  issue: RedmineIssue,
  action: "created" | "updated",
): string {
  const response = `<?xml version="1.0" encoding="UTF-8"?>
<response>
  <status>success</status>
  <message>Redmine issue #${issue.id} was successfully ${action}: ${issueUrl(issue.id)}</message>
  ${formatIssue(issue)}
</response>`;
  return response;
}

/**
 * Format issue deletion result
 */
export function formatIssueDeleted(id: number): string {
  const response = `<?xml version="1.0" encoding="UTF-8"?>
<response>
  <status>success</status>
  <message>Redmine issue #${id} was successfully deleted.</message>
</response>`;
  return response;
}

/**
 * Format the list of issue statuses
 */
export function formatIssueStatuses(statuses: RedmineIssueStatus[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<issue_statuses>
${statuses
  .map(
    (status) => `  <issue_status>
    <id>${status.id}</id>
    <name>${escapeXml(status.name)}</name>
    <is_closed>${status.is_closed}</is_closed>
  </issue_status>`,
  )
  .join("\n")}
</issue_statuses>`;
}
