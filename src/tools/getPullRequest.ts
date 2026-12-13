import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { octokit } from "../github.js";

export function registerGetPullRequest(server: McpServer) {
  server.registerTool(
    "get_pull_request",
    {
      description:
        "Get details for a single pull request, including its description and changed files.",
      inputSchema: {
        owner: z.string().describe("Repository owner, e.g. 'octocat'"),
        repo: z.string().describe("Repository name, e.g. 'hello-world'"),
        pull_number: z.number().int().positive().describe("The pull request number"),
      },
    },
    async ({ owner, repo, pull_number }) => {
      console.error("[tool:get_pull_request] called with", { owner, repo, pull_number });

      try {
        console.error(`[tool:get_pull_request] requesting GET /repos/${owner}/${repo}/pulls/${pull_number}`);
        const { data: pr } = await octokit.rest.pulls.get({ owner, repo, pull_number });

        console.error(`[tool:get_pull_request] requesting GET /repos/${owner}/${repo}/pulls/${pull_number}/files`);
        const files = await octokit.paginate(octokit.rest.pulls.listFiles, {
          owner,
          repo,
          pull_number,
          per_page: 100,
        });
        console.error(`[tool:get_pull_request] PR #${pr.number} has ${files.length} changed files`);

        const result = {
          number: pr.number,
          title: pr.title,
          author: pr.user?.login,
          state: pr.state,
          draft: pr.draft,
          merged: pr.merged,
          base: pr.base.ref,
          head: pr.head.ref,
          body: pr.body,
          additions: pr.additions,
          deletions: pr.deletions,
          url: pr.html_url,
          files: files.map((file) => ({
            filename: file.filename,
            status: file.status,
            additions: file.additions,
            deletions: file.deletions,
          })),
        };

        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[tool:get_pull_request] error:", message);
        return {
          isError: true,
          content: [{ type: "text", text: `Failed to get pull request: ${message}` }],
        };
      }
    },
  );
  console.error("[tools] registered: get_pull_request");
}
