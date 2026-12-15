import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { octokit } from "../github.js";

export function registerCreatePullRequest(server: McpServer) {
  server.registerTool(
    "create_pull_request",
    {
      description:
        "Create a pull request on GitHub. This writes to the repository. Before calling, show the user the full draft (title, body, head and base branches, draft status) in chat and wait for their explicit approval. Only set user_approved to true after they have approved that exact draft.",
      inputSchema: {
        owner: z.string().describe("Repository owner, e.g. 'octocat'"),
        repo: z.string().describe("Repository name, e.g. 'hello-world'"),
        title: z.string().min(1).describe("The pull request title"),
        body: z.string().optional().describe("The pull request description, in markdown"),
        head: z
          .string()
          .min(1)
          .describe("The branch containing the changes. Use 'user:branch' for cross-repo PRs"),
        base: z.string().min(1).describe("The branch to merge into, e.g. 'main'"),
        draft: z.boolean().optional().describe("Open as a draft pull request"),
        user_approved: z
          .literal(true)
          .describe("Must be true, and only after the user approved the draft in chat"),
      },
    },
    async ({ owner, repo, title, body, head, base, draft }) => {
      console.error("[tool:create_pull_request] called with", { owner, repo, title, head, base, draft });

      try {
        console.error(`[tool:create_pull_request] requesting POST /repos/${owner}/${repo}/pulls`);
        const { data } = await octokit.rest.pulls.create({
          owner,
          repo,
          title,
          head,
          base,
          ...(body !== undefined && { body }),
          ...(draft !== undefined && { draft }),
        });

        console.error(`[tool:create_pull_request] created #${data.number}`);
        return {
          content: [
            {
              type: "text",
              text: `Created pull request #${data.number}: ${data.title}\n${data.html_url}`,
            },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[tool:create_pull_request] error:", message);
        return {
          isError: true,
          content: [{ type: "text", text: `Failed to create pull request: ${message}` }],
        };
      }
    },
  );
  console.error("[tools] registered: create_pull_request");
}
