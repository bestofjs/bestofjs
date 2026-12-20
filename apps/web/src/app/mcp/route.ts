import {
  localhostAllowedHostnames,
  originValidationResponse,
} from "@modelcontextprotocol/server";
import { createMcpHandler } from "mcp-handler";

import { isMainApp } from "@/config/apps";
import { MCP_URL } from "@/config/site";
import { registerTools } from "@/server/mcp/tools";

const allowedOrigins = [new URL(MCP_URL).hostname];
if (process.env.NODE_ENV === "development") {
  allowedOrigins.push(...localhostAllowedHostnames());
}

const handler = createMcpHandler(registerTools, {
  serverInfo: { name: "bestofjs", version: "1.0.0" },
  instructions:
    "Discover and compare curated web development projects by GitHub star growth. For a single repository's current star count, security audits, or API documentation, use upstream sources.",
});

function handle(request: Request) {
  if (!isMainApp) return new Response(null, { status: 404 });
  return originValidationResponse(request, allowedOrigins) ?? handler(request);
}

export { handle as GET, handle as POST };
