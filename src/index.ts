import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerTools } from "./tools/index.js";

const server = new McpServer({
  name: "github-mcp-server",
  version: "1.0.0",
});
console.error("[server] created");

registerTools(server);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[server] connected, listening on stdio");
}

main().catch((error) => {
  console.error("[server] fatal error:", error);
  process.exit(1);
});
