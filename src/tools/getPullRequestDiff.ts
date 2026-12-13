import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { octokit } from "../github.js";

const MAX_DIFF_CHARS = 100_000;

export function registerGetPullRequestDiff(server: McpServer) {
  server.registerTool(
    "get_pull_request_diff",
    {
      description:
        "Get the unified diff for a pull request, showing the exact lines added and removed in each file.",
      inputSchema: {
        owner: z.string().describe("Repository owner, e.g. 'octocat'"),
        repo: z.string().describe("Repository name, e.g. 'hello-world'"),
        pull_number: z.number().int().positive().describe("The pull request number"),
      },
    },
    async ({ owner, repo, pull_number }) => {
      console.error("[tool:get_pull_request_diff] called with", { owner, repo, pull_number });

      try {
        console.error(
          `[tool:get_pull_request_diff] requesting GET /repos/${owner}/${repo}/pulls/${pull_number} (diff)`,
        );
        const response = await octokit.rest.pulls.get({
          owner,
          repo,
          pull_number,
          mediaType: { format: "diff" },
        });

        const diff = response.data as unknown as string;
        console.error(`[tool:get_pull_request_diff] received ${diff.length} characters`);

        const truncated = diff.length > MAX_DIFF_CHARS;
        const text = truncated
          ? `${diff.slice(0, MAX_DIFF_CHARS)}\n\n[diff truncated: showing ${MAX_DIFF_CHARS} of ${diff.length} characters]`
          : diff;

        return {
          content: [{ type: "text", text: text || "(empty diff)" }],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[tool:get_pull_request_diff] error:", message);
        return {
          isError: true,
          content: [{ type: "text", text: `Failed to get pull request diff: ${message}` }],
        };
      }
    },
  );
  console.error("[tools] registered: get_pull_request_diff");
}
