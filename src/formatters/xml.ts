/**
 * Escape text for the XML-like tool output.
 *
 * Names, descriptions and comments come from Redmine users, so every one of
 * them goes through this before it is put into the output. Otherwise a value
 * such as "</description><url>..." could forge elements of the output.
 */
export function escapeXml(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value)
    .replace(/[&]/g, "&amp;")
    .replace(/[<]/g, "&lt;")
    .replace(/[>]/g, "&gt;")
    .replace(/["]/g, "&quot;")
    .replace(/[']/g, "&apos;");
}
