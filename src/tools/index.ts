import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerPing } from "./ping.js";
import { registerListPullRequests } from "./listPullRequests.js";
import { registerGetPullRequest } from "./getPullRequest.js";
import { registerGetPullRequestDiff } from "./getPullRequestDiff.js";

export function registerTools(server: McpServer) {
  registerPing(server);
  registerListPullRequests(server);
  registerGetPullRequest(server);
  registerGetPullRequestDiff(server);
}
