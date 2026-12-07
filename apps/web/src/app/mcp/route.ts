import { createMcpHandler } from "mcp-handler";

import { isMainApp } from "@/config/apps";
import { APP_CANONICAL_URL, APP_VERSION } from "@/config/site";
import { registerBestOfJsTools } from "@/server/mcp";

const mcpHandler = createMcpHandler(registerBestOfJsTools, {
  serverInfo: { name: "bestofjs", version: APP_VERSION },
  maxSubscriptions: 0,
});

function handler(request: Request) {
  if (!isMainApp) return new Response(null, { status: 404 });

  const origin = request.headers.get("origin");
  if (origin !== null && origin !== APP_CANONICAL_URL) {
    return new Response(null, { status: 403 });
  }

  return mcpHandler(request);
}

export { handler as DELETE, handler as GET, handler as POST };
