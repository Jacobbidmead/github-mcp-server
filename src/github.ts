import { Octokit } from "@octokit/rest";

const token = process.env.GITHUB_TOKEN;

if (!token) {
  throw new Error("GITHUB_TOKEN is not set. Add it to .env");
}

console.error("[github] GITHUB_TOKEN found");

export const octokit: Octokit = new Octokit({ auth: token });

console.error("[github] Octokit client created");
