# github-mcp-server

An MCP (Model Context Protocol) server, written in TypeScript, that connects Claude to GitHub. It exposes GitHub operations as tools, so you can read and create pull requests, and more, in chat.

## How it works

```
Claude (MCP client) -> stdio -> this server -> Octokit -> GitHub API
```

The client launches the server as a child process and exchanges JSON-RPC messages over stdin/stdout. Tool handlers call GitHub through Octokit.

## Setting up an MCP server from scratch

### 1. Create the repo on GitHub
Create an empty repository and clone it, or run `git init` locally and add the remote later.

### 2. Initialise the Node and TypeScript project
```sh
npm init -y
npm i -D typescript tsx @types/node
npx tsc --init
```

### 3. Get keys and add them to `.env`
Create a GitHub fine-grained personal access token (Settings, Developer settings, Personal access tokens, Fine-grained tokens). Give it only the permissions the tools need, for example Pull requests: Read for the read tools, and Pull requests: Read and write for `create_pull_request`.

```
GITHUB_TOKEN=github_pat_xxxxxxxx
```

Add `.env` to `.gitignore` before the first commit. Keep a blank `.env.example` in the repo as a template.

### 4. Install the dependencies
```sh
npm i @modelcontextprotocol/sdk zod @octokit/rest
```

- `@modelcontextprotocol/sdk`: the MCP protocol implementation.
- `zod`: describes and validates tool inputs.
- `@octokit/rest`: GitHub's API client.

### 5. Configure the project
**`package.json`**
- Set `"type": "module"`.
- Add scripts:
  ```json
  "build": "tsc",
  "start": "node --env-file=.env build/index.js",
  "dev": "tsx --env-file=.env watch src/index.ts",
  "typecheck": "tsc --noEmit"
  ```

**`tsconfig.json`**
- `module` and `moduleResolution`: `nodenext` (or `node16`).
- `rootDir`: `src`, `outDir`: `build`.
- `strict`: `true`.
- `types`: `["node"]`. TypeScript 7 does not load `@types/node` automatically, so `process` is otherwise undefined.

With these settings, relative imports in your own code need the `.js` extension even though the files are `.ts`. It looks odd, but it is how Node ESM works:

```ts
import { registerTools } from "./tools/index.js";
```

### 6. Set up the file structure
- `src/index.ts`: creates the server and starts it.
- `src/github.ts`: creates the Octokit client from the token.
- `src/tools/`: one file per tool, registered together in `src/tools/index.ts`

### 7. Write the hello server
Build a server with a name and version and one trivial tool, `ping`, that returns "pong". Then connect it to the stdio transport.

- **Server creation**: you give it an identity and capabilities.
- **Tool registration**: a name, description, input schema and handler.
- **Transport connection**: this is where it starts listening.

```ts
const server = new McpServer({ name: "github-mcp-server", version: "1.0.0" });

server.registerTool(
  "ping",
  { description: "Returns 'pong'.", inputSchema: {} },
  async () => ({ content: [{ type: "text", text: "pong" }] }),
);

await server.connect(new StdioServerTransport());
```

**Log to stderr, never stdout.** stdout carries the JSON-RPC messages, so a stray `console.log` corrupts the protocol. Use `console.error`.

### 8. Test with the Inspector
```sh
npm run build
npx @modelcontextprotocol/inspector node --env-file=.env build/index.js
```

In the web UI, connect, list tools and call `ping`. If you see "pong", the whole pipeline works: protocol, transport and tool call.

## Tools

| Tool | Description | Inputs |
|------|-------------|--------|
| `ping` | Returns "pong". Checks the server is running. | none |
| `list_pull_requests` | Lists pull requests for a repository. | `owner`, `repo`, `state` (`open`, `closed`, `all`) |
| `get_pull_request` | Gets one pull request with its description and changed files. | `owner`, `repo`, `pull_number` |
| `get_pull_request_diff` | Gets the unified diff for a pull request (truncated at 100,000 characters). | `owner`, `repo`, `pull_number` |
| `create_pull_request` | Creates a pull request. Writes to the repository, so it requires the user's approval of the draft first. | `owner`, `repo`, `title`, `head`, `base`, `body` (optional), `draft` (optional), `user_approved` (must be `true`) |

### Creating pull requests

`create_pull_request` is the only tool that writes to GitHub. To keep it from firing unreviewed, the model must show the full draft (title, body, head, base, draft status) in chat and wait for approval. `user_approved` is a required literal `true`, so a call without it fails input validation. On success it returns the new PR number and URL.

Example call:

```json
{
  "owner": "octocat",
  "repo": "hello-world",
  "title": "Add greeting",
  "body": "## Description\nAdds a greeting.",
  "head": "feature/greeting",
  "base": "main",
  "draft": false,
  "user_approved": true
}
```

Only changes committed and pushed to `head` are included in the PR.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Run from source with tsx, restarting on changes |
| `npm run build` | Compile to `build/` |
| `npm start` | Run the compiled server |
| `npm run typecheck` | Type-check without emitting |

## Use it from Claude Code
```sh
claude mcp add github --env GITHUB_TOKEN=your_token -- node /absolute/path/to/build/index.js
```
