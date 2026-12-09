# github-mcp-server

An MCP (Model Context Protocol) server, written in TypeScript, that connects to GitHub. It exposes GitHub operations as tools that MCP clients can call.

## Stack

- Node.js with TypeScript, ES modules (`"type": "module"`)
- `@modelcontextprotocol/sdk` for the MCP server
- `@octokit/rest` for the GitHub API
- `zod` for validating tool inputs
- `tsx` for development

## Structure

- `src/index.ts`: entry point
- `src/github.ts`: GitHub client
- `src/tools/`: one file per MCP tool, registered in `src/tools/index.ts`
- `build/`: compiled output (gitignored)

## Commands

- `npm run dev`: run with tsx in watch mode
- `npm run build`: compile with tsc to `build/`
- `npm start`: run the compiled server
- `npm run typecheck`: type-check without emitting

## Configuration

- The GitHub token is read from `GITHUB_TOKEN` in `.env`. Never commit `.env` or print the token.

## Conventions

- Relative imports must use the `.js` extension, even though the files are `.ts` (e.g. `import { x } from "./github.js"`).
- Validate all tool inputs with zod.
- Do not add unnecessary comments. Only comment when the reason behind the code is not obvious.

## Git

- Do not commit or push unless explicitly asked.
