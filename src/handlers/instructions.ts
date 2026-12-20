/**
 * Instructions sent to the client when it connects (MCP `instructions`).
 *
 * Redmine issues and GitHub issues / pull requests both use `#123`, so a bare
 * `#123` in a reply does not tell the reader which one is meant. Redmine is
 * also often private, so its issues should not leak into GitHub.
 */
export const SERVER_INSTRUCTIONS = [
  "Redmine issue numbers and GitHub issue / pull request numbers share the same `#123` notation, so a bare `#123` does not tell the reader which one is meant.",
  "When you mention a Redmine issue to the user, write it as `Redmine #123`, or as a Markdown link to the `url` that the tools return, such as [Redmine #123](https://redmine.example.com/issues/123). Never write a bare `#123` for a Redmine issue.",
  "When you mention a GitHub issue or pull request in the same reply, write it as `owner/repo#123`.",
  "Inside Redmine text that you write through these tools (issue descriptions and notes), `#123` is Redmine's own link syntax for a Redmine issue, so keep using it there.",
  "Redmine is often run privately, for example inside a company, so what it holds is not meant to be seen outside it. When you write to GitHub or anywhere else outside Redmine, such as a pull request title or description, an issue, a comment or a commit message, do not mention that the work is tracked in Redmine: leave out Redmine issue numbers, Redmine URLs and the Redmine host, and describe the change itself instead. Include them only if the user explicitly asks you to.",
].join("\n");
