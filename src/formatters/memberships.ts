import type {
  RedmineMembership,
  RedmineMembershipList,
  RedmineRole,
} from "../lib/types/index.js";

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/[&]/g, "&amp;")
    .replace(/[<]/g, "&lt;")
    .replace(/[>]/g, "&gt;")
    .replace(/["]/g, "&quot;")
    .replace(/[']/g, "&apos;");
}

/**
 * Format a single project membership
 */
export function formatMembership(membership: RedmineMembership): string {
  const principal = membership.user
    ? `<user><id>${membership.user.id}</id><name>${escapeXml(membership.user.name)}</name></user>`
    : membership.group
      ? `<group><id>${membership.group.id}</id><name>${escapeXml(membership.group.name)}</name></group>`
      : "";
  const roles = membership.roles
    .map(
      (role) =>
        `<role><id>${role.id}</id><name>${escapeXml(role.name)}</name>${role.inherited ? "<inherited>true</inherited>" : ""}</role>`,
    )
    .join("");
  return `<membership>
  <id>${membership.id}</id>
  <project><id>${membership.project.id}</id><name>${escapeXml(membership.project.name)}</name></project>
  ${principal}
  <roles>${roles}</roles>
</membership>`;
}

/**
 * Format the memberships of a project
 */
export function formatMemberships(response: RedmineMembershipList): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<memberships total_count="${response.total_count}" offset="${response.offset}" limit="${response.limit}">
${response.memberships.map(formatMembership).join("\n")}
</memberships>`;
}

/**
 * Format the result of adding a membership
 */
export function formatMembershipCreated(membership: RedmineMembership): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<response>
  <message>Membership ${membership.id} was successfully created.</message>
  ${formatMembership(membership)}
</response>`;
}

/**
 * Format the result of removing a membership
 */
export function formatMembershipDeleted(id: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<response>
  <message>Membership ${id} was successfully deleted.</message>
</response>`;
}

/**
 * Format the list of roles
 */
export function formatRoles(roles: RedmineRole[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<roles>
${roles.map((role) => `  <role><id>${role.id}</id><name>${escapeXml(role.name)}</name></role>`).join("\n")}
</roles>`;
}
