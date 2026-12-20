# Redmine MCP Server

This is a Model Context Protocol (MCP) server implementation for Redmine. It integrates with Redmine's REST API to provide ticket and project information to LLMs.

## Features

Supports stable resources from Redmine REST API:

- Issues (1.0~)
- Projects (1.0~)
- Users (1.1~)
- Time Entries (1.1~)

### Tools

#### Issues

- Search Issues
  - Filter by project, status, assignee, etc.
  - Keyword search
  - Custom field support
- Create/Update Issues
  - Set tracker, status, priority
  - Configure custom fields
  - Add comments
- Delete Issues

#### Projects

- Search Projects
  - Filter by active/archived/closed status
  - Keyword search
- Get Project Details
  - Include trackers, categories information
- Create/Update Projects
  - Configure modules and trackers
  - Set member inheritance
- Archive/Unarchive Projects
- Delete Projects

#### Time Entries

- Search Time Entries
  - Filter by project, user, date range
- Get Time Entry Details
- Create/Update Time Entries
  - Record against project or issue
  - Specify activity
  - Custom field support
- Delete Time Entries

### Issue Number Notation

Redmine issues and GitHub issues / pull requests both use `#123`, so a bare `#123` does not tell the reader which one is meant. To avoid this:

- Issue and project output includes the Redmine web URL (`<url>`).
- On connect, the server sends MCP `instructions` asking the client to write Redmine issues in replies as `Redmine #123` or as a link to the URL, never as a bare `#123`. Inside Redmine issue descriptions and notes, `#123` stays as is, since it is Redmine's own link syntax.

## Usage with Claude

First build the server from a clone of this repository (see [Building](#building)):

```bash
git clone https://github.com/stoneream/mcp-server-redmine.git
cd mcp-server-redmine
pnpm install
pnpm build
```

Then configure Claude to start the built file with `node`:

```json
{
  "mcp-server-redmine": {
    "command": "node",
    "args": ["/path/to/mcp-server-redmine/dist/index.js"],
    "env": {
      "REDMINE_HOST": "https://your-redmine.example.com",
      "REDMINE_API_KEY": "your-api-key-here"
    }
  }
}
```

### Configuration Options

- `command`: `node` (Node.js 22 or later)
- `args`: Absolute path to `dist/index.js` in your clone
- `env`: Environment variables
  - `REDMINE_HOST`: Redmine server URL
  - `REDMINE_API_KEY`: Your Redmine API key

## Setup

### Getting an API Key

1. Enable REST API in Redmine admin settings
2. Get API key from user settings page

### Environment Variables

Set the following environment variables:

- `REDMINE_API_KEY`: API key obtained from Redmine user settings
- `REDMINE_HOST`: Redmine server URL (e.g., `https://redmine.example.com`)

## Testing

### Unit Tests

```bash
# Run tests
pnpm test
```

For data safety, only GET operations are included in tests.

### Inspector Testing

Use [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) to verify functionality.

#### GUI Mode

```bash
# Build
pnpm build

# Set execute permission (important)
chmod +x dist/index.js

# Launch inspector
pnpm dlx @modelcontextprotocol/inspector dist/index.js
```

#### CLI Mode

#### CLI Testing Commands

Here are practical examples for testing the Redmine MCP Server using CLI mode.

**Prerequisites:**

```bash
# Build the project
pnpm build

# Set execute permission
chmod +x dist/index.js

# Set environment variables
export REDMINE_API_KEY=your-api-key-here
export REDMINE_HOST=http://localhost:3000  # or your Redmine server URL
```

**Basic Testing Commands:**

1. **List available tools:**

   ```bash
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/list
   ```

2. **Test Issues functionality:**

   ```bash
   # List issues (with limit)
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/call \
     --tool-name list_issues \
     --tool-arg limit=5

   # Get specific issue details
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/call \
     --tool-name get_issue \
     --tool-arg id=1

   # Filter issues by project
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/call \
     --tool-name list_issues \
     --tool-arg project_id=1 \
     --tool-arg limit=3
   ```

3. **Test Projects functionality:**

   ```bash
   # List all projects
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/call \
     --tool-name list_projects

   # Get specific project details
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/call \
     --tool-name show_project \
     --tool-arg id=1
   ```

4. **Test Users functionality (requires admin privileges):**

   ```bash
   # List users
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/call \
     --tool-name list_users

   # Get specific user details
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/call \
     --tool-name show_user \
     --tool-arg id=1
   ```

5. **Test Time Entries functionality:**

   ```bash
   # List time entries
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/call \
     --tool-name list_time_entries \
     --tool-arg limit=5

   # Get specific time entry details
   pnpm dlx @modelcontextprotocol/inspector --cli \
     -e REDMINE_API_KEY=$REDMINE_API_KEY \
     -e REDMINE_HOST=$REDMINE_HOST \
     node dist/index.js \
     --method tools/call \
     --tool-name show_time_entry \
     --tool-arg id=1
   ```

**Advanced Testing:**

```bash
# Filter issues by status
pnpm dlx @modelcontextprotocol/inspector --cli \
  -e REDMINE_API_KEY=$REDMINE_API_KEY \
  -e REDMINE_HOST=$REDMINE_HOST \
  node dist/index.js \
  --method tools/call \
  --tool-name list_issues \
  --tool-arg status_id=1 \
  --tool-arg limit=5

# Search issues by keyword
pnpm dlx @modelcontextprotocol/inspector --cli \
  -e REDMINE_API_KEY=$REDMINE_API_KEY \
  -e REDMINE_HOST=$REDMINE_HOST \
  node dist/index.js \
  --method tools/call \
  --tool-name list_issues \
  --tool-arg subject="bug" \
  --tool-arg limit=3

# Get time entries for specific project
pnpm dlx @modelcontextprotocol/inspector --cli \
  -e REDMINE_API_KEY=$REDMINE_API_KEY \
  -e REDMINE_HOST=$REDMINE_HOST \
  node dist/index.js \
  --method tools/call \
  --tool-name list_time_entries \
  --tool-arg project_id=1 \
  --tool-arg limit=10
```

**Troubleshooting:**

- **Connection issues**: Verify your Redmine server is running and accessible:

  ```bash
  curl -H "X-Redmine-API-Key: $REDMINE_API_KEY" \
       "$REDMINE_HOST/projects.json"
  ```

- **Permission errors**: Some operations require administrator privileges. Check your API key permissions in Redmine.

- **Environment variables**: Ensure environment variables are properly set:

  ```bash
  echo $REDMINE_API_KEY
  echo $REDMINE_HOST
  ```

- **Build issues**: Make sure the project is built and permissions are set:
  ```bash
  pnpm build
  chmod +x dist/index.js
  ls -la dist/index.js
  ```

## Permissions

Some features require administrator privileges:

### User-Related Operations

- `list_users`: Admin required
- `create_user`: Admin required
- `update_user`: Admin required
- `delete_user`: Admin required

Available information varies based on user permission levels. For details, see [Redmine API Documentation](https://www.redmine.org/projects/redmine/wiki/Rest_Users).

## Development

### Requirements

- [mise](https://mise.jdx.dev/)

The Node.js and pnpm versions are pinned in `mise.toml`. Install them with:

```bash
mise install
```

### Libraries

- `@modelcontextprotocol/sdk`: MCP SDK
- `zod`: Schema validation
- `typescript`: Type system

### Directory Structure

```
.
├── src/
│   ├── tools/            # Tool definitions
│   │   ├── issues.ts
│   │   ├── projects.ts
│   │   ├── time_entries.ts
│   │   └── index.ts
│   ├── formatters/       # Formatters
│   │   ├── issues.ts
│   │   ├── projects.ts
│   │   ├── time_entries.ts
│   │   └── index.ts
│   ├── lib/              # Common libraries
│   │   ├── client.ts     # Redmine API client
│   │   ├── config.ts     # Configuration management
│   │   └── types.ts      # Type definitions
│   ├── handlers.ts       # Request handlers
│   └── index.ts          # Entry point
├── docs/
│   └── adr/              # Architecture Decision Records
├── package.json          # Project configuration
├── tsconfig.json         # TypeScript configuration
├── tsconfig.build.json   # Build-only config (excludes __tests__)
└── README.md             # Documentation
```

### Building

```bash
# Install Node.js and pnpm
mise install

# Install dependencies
pnpm install

# Build
pnpm build

# Start development server
pnpm dev
```

### Checks

CI (`.github/workflows/ci.yml`) runs the following on every pull request and on pushes to `main`. Run them locally before pushing.

```bash
# Check formatting (pnpm format to fix)
pnpm format:check

# Lint
pnpm lint

# Type-check, including test files
pnpm typecheck

# Run tests
pnpm test
```

### Architecture Decision Records

Major design decisions are documented in `docs/adr`. Refer to these documents when adding or modifying features.

## License

MIT

## Related Projects

- [Model Context Protocol](https://modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Redmine](https://www.redmine.org/)
