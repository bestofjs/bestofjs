import type { McpServer } from "@modelcontextprotocol/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DELETE, GET, POST } from "./route";

const app = vi.hoisted(() => ({ isMainApp: true }));
vi.mock("@/config/apps", () => app);
vi.mock("@/server/mcp", () => ({
  registerBestOfJsTools(server: McpServer) {
    server.registerTool("catalog_test", {}, () => ({
      content: [{ type: "text", text: "ok" }],
    }));
  },
}));

const endpoint = "https://bestofjs.org/mcp";
const accept = "application/json, text/event-stream";
const modernVersion = "2026-07-28";
const clientInfo = { name: "test-client", version: "1.0.0" };

afterEach(() => {
  app.isMainApp = true;
});

describe("/mcp route", () => {
  it("lists registered tools on independent modern HTTP requests", async () => {
    const responses = await Promise.all(
      [1, 2].map((id) =>
        POST(
          new Request(endpoint, {
            method: "POST",
            headers: {
              accept,
              "content-type": "application/json",
              "mcp-method": "tools/list",
              "mcp-protocol-version": modernVersion,
            },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id,
              method: "tools/list",
              params: {
                _meta: {
                  "io.modelcontextprotocol/protocolVersion": modernVersion,
                  "io.modelcontextprotocol/clientInfo": clientInfo,
                  "io.modelcontextprotocol/clientCapabilities": {},
                },
              },
            }),
          }),
        ),
      ),
    );

    for (const [index, response] of responses.entries()) {
      expect(response.status).toBe(200);
      expect(response.headers.has("mcp-session-id")).toBe(false);
      const body = await response.text();
      const message = response.headers
        .get("content-type")
        ?.includes("text/event-stream")
        ? body
            .split("\n")
            .find((line) => line.startsWith("data: {"))
            ?.slice(6)
        : body;
      expect(JSON.parse(message ?? "{}")).toMatchObject({
        id: index + 1,
        result: { tools: [expect.objectContaining({ name: "catalog_test" })] },
      });
    }
  });

  it("answers a 2025-era initialize without allocating a session", async () => {
    const response = await POST(
      new Request(endpoint, {
        method: "POST",
        headers: { accept, "content-type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-11-25",
            clientInfo,
            capabilities: {},
          },
        }),
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.has("mcp-session-id")).toBe(false);
    expect(await response.text()).toContain('"protocolVersion":"2025-11-25"');
  });

  it.each([
    ["GET", GET],
    ["DELETE", DELETE],
  ] as const)(
    "returns 405 for stateless %s operations",
    async (method, handler) => {
      const response = await handler(
        new Request(endpoint, { method, headers: { accept } }),
      );
      expect(response.status).toBe(405);
      expect(response.headers.get("allow")).toBe("POST");
    },
  );

  it("checks explicit browser origins before handing off requests", async () => {
    for (const origin of ["https://elsewhere.example", "null"]) {
      const response = await POST(
        new Request(endpoint, { method: "POST", headers: { origin } }),
      );
      expect(response.status).toBe(403);
    }
    const response = await GET(
      new Request(endpoint, {
        headers: { accept, origin: "https://bestofjs.org" },
      }),
    );
    expect(response.status).toBe(405);
  });

  it.each([
    ["GET", GET],
    ["POST", POST],
    ["DELETE", DELETE],
  ] as const)("returns a plain No AI 404 for %s", async (method, handler) => {
    app.isMainApp = false;
    const response = await handler(
      new Request("https://noai.bestofjs.org/mcp", {
        method,
        headers: { accept },
      }),
    );
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("");
  });
});
