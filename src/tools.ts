import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { octokit } from "./github.js";

export function registerTools(server: McpServer) {
  server.registerTool(
    "ping",
    {
      description: "Check that the server is running. Returns 'pong'.",
      inputSchema: {},
    },
    async () => {
      console.error("[tool:ping] called");
      return { content: [{ type: "text", text: "pong" }] };
    },
  );
  console.error("[tools] registered: ping");

  server.registerTool(
    "list_pull_requests",
    {
      description: "List pull requests for a GitHub repository.",
      inputSchema: {
        owner: z.string().describe("Repository owner, e.g. 'octocat'"),
        repo: z.string().describe("Repository name, e.g. 'hello-world'"),
        state: z
          .enum(["open", "closed", "all"])
          .default("open")
          .describe("Filter by PR state"),
      },
    },
    async ({ owner, repo, state }) => {
      console.error("[tool:list_pull_requests] called with", { owner, repo, state });

      try {
        console.error(`[tool:list_pull_requests] requesting GET /repos/${owner}/${repo}/pulls`);
        const { data } = await octokit.rest.pulls.list({ owner, repo, state });
        console.error(`[tool:list_pull_requests] GitHub returned ${data.length} pull requests`);

        const pullRequests = data.map((pr) => ({
          number: pr.number,
          title: pr.title,
          author: pr.user?.login,
          state: pr.state,
          url: pr.html_url,
        }));

        return {
          content: [{ type: "text", text: JSON.stringify(pullRequests, null, 2) }],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[tool:list_pull_requests] error:", message);
        return {
          isError: true,
          content: [{ type: "text", text: `Failed to list pull requests: ${message}` }],
        };
      }
    },
  );
  console.error("[tools] registered: list_pull_requests");
}
