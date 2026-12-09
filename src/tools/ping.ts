import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerPing(server: McpServer) {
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
}
