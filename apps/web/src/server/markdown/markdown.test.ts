import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

const { app, getTagBySlug } = vi.hoisted(() => ({
  app: { isMainApp: true },
  getTagBySlug: vi.fn(),
}));
vi.mock("@/config/apps", () => app);
vi.mock("@repo/core/services/tags", () => ({ getTagBySlug }));

import { GET as getAboutMarkdown } from "@/app/about/markdown/route";
import { MCP_URL } from "@/config/site";
import { proxy } from "@/proxy";

import { prefersMarkdown } from "./accept";
import { link, searchParams, text } from "./format";
import { markdownResponse } from "./response";
import { githubReadmeURL, markdownURL } from "./urls";

describe("Accept negotiation", () => {
  it.each([
    [null, false],
    ["*/*", false],
    ["text/html,application/xhtml+xml,*/*;q=0.8", false],
    ["text/markdown", true],
    ["text/markdown;q=0", false],
    ["text/markdown;q=.5,text/html;q=.8", false],
    ["text/markdown;q=.8,text/html;q=.5", true],
    ["text/markdown;q=0,text/*;q=1", false],
    ["TEXT/MARKDOWN;Q=1,text/html;q=.5", true],
    ["text/markdown;q=bogus", false],
    ["text/markdown;q=2", false],
    ["text/markdown;q=.5,*/*;q=.8", false],
  ])("%s → %s", (accept, expected) =>
    expect(prefersMarkdown(accept)).toBe(expected),
  );
});
describe("public routing", () => {
  const request = (path: string, headers: Record<string, string> = {}) =>
    new NextRequest(`https://bestofjs.org${path}`, { headers });
  it("rewrites home and suffix URLs, retaining repeated query parameters", async () => {
    expect(
      (await proxy(request("/", { accept: "text/markdown" }))).headers.get(
        "x-middleware-rewrite",
      ),
    ).toBe("https://bestofjs.org/markdown");
    expect(
      (
        await proxy(request("/projects.md?tags=react&tags=vue&page=2"))
      ).headers.get("x-middleware-rewrite"),
    ).toBe("https://bestofjs.org/projects/markdown?tags=react&tags=vue&page=2");
  });
  it("serves client setup in both public Markdown forms of About", async () => {
    for (const req of [
      request("/about.md"),
      request("/about", { accept: "text/markdown" }),
    ]) {
      expect((await proxy(req)).headers.get("x-middleware-rewrite")).toBe(
        "https://bestofjs.org/about/markdown",
      );
    }
    const markdown = await getAboutMarkdown().text();
    expect(markdown).toContain("## MCP\n");
    expect(markdown).toContain(
      `claude mcp add --transport http bestofjs ${MCP_URL}`,
    );
    expect(markdown).toContain("### Codex\n");
    expect(markdown).toContain(`codex mcp add bestofjs --url ${MCP_URL}`);
    expect(markdown).toContain("~/.cursor/mcp.json");
    expect(markdown).toContain(".vscode/mcp.json");
  });
  it("returns Markdown 404 for unknown suffix and direct internal routes", async () => {
    for (const path of [
      "/missing.md",
      "/markdown",
      "/%6darkdown",
      "/projects/react/markdown",
      "/projects/%6darkdown",
      "/%ZZ/%6darkdown",
    ]) {
      const response = await proxy(request(path));
      expect(response.status).toBe(404);
      expect(response.headers.get("content-type")).toContain("text/markdown");
    }
  });
  it("leaves unsupported HTML, assets, and ordinary browsers alone", async () => {
    for (const path of ["/missing", "/logo.png"])
      expect(
        (await proxy(request(path, { accept: "text/markdown" }))).headers.has(
          "x-middleware-rewrite",
        ),
      ).toBe(false);
    expect(
      (await proxy(request("/projects", { accept: "text/html" }))).headers.get(
        "vary",
      ),
    ).toContain("Accept");
  });
  it.each<Record<string, string>>([
    { rsc: "1" },
    { "next-router-prefetch": "1" },
    { purpose: "prefetch" },
    { "next-router-state-tree": "[]" },
  ])("preserves internal navigation %s", async (headers) => {
    expect(
      (
        await proxy(
          request("/projects", { accept: "text/markdown", ...headers }),
        )
      ).headers.has("x-middleware-rewrite"),
    ).toBe(false);
  });
  it("keeps legacy framework links before the tag is renamed", async () => {
    getTagBySlug.mockResolvedValueOnce(undefined);
    const response = await proxy(request("/projects?tags=nodejs-framework"));
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.has("location")).toBe(false);
    expect(getTagBySlug).toHaveBeenLastCalledWith("backend-framework");
  });

  it.each(["/projects", "/projects.md"])(
    "redirects legacy framework links after the rename for %s",
    async (path) => {
      getTagBySlug.mockResolvedValueOnce({ code: "backend-framework" });
      const response = await proxy(
        request(
          `${path}?tags=nodejs-framework&tags=deno&tags=bun&sort=monthly&utm_source=risingstars&page=2`,
        ),
      );
      expect(response.status).toBe(307);
      const target = new URL(response.headers.get("location") ?? "");
      expect(target.pathname).toBe(path);
      expect(target.searchParams.getAll("tags")).toEqual([
        "deno",
        "bun",
        "backend-framework",
      ]);
      expect(target.searchParams.get("sort")).toBe("monthly");
      expect(target.searchParams.get("utm_source")).toBe("risingstars");
      expect(target.searchParams.get("page")).toBe("2");
    },
  );

  it("keeps one copy of the new tag when both codes are in a No AI link", async () => {
    app.isMainApp = false;
    try {
      getTagBySlug.mockResolvedValueOnce({ code: "backend-framework" });
      const response = await proxy(
        request("/projects?tags=nodejs-framework&tags=backend-framework&ai=1"),
      );
      expect(response.headers.get("location")).toBe(
        "https://bestofjs.org/projects?tags=backend-framework&ai=1",
      );
    } finally {
      app.isMainApp = true;
    }
  });

  it("disables the agent endpoints on No AI", async () => {
    app.isMainApp = false;
    try {
      for (const path of [
        "/index.md",
        "/llms.txt",
        "/llms%2etxt",
        "/mcp",
        "/markdown",
        "/projects/markdown",
        "/projects/%6darkdown",
        "/projects.md?tags=nodejs-framework",
      ]) {
        const response = await proxy(request(path));
        expect(response.status).toBe(404);
        expect(response.headers.get("content-type")).toBeNull();
      }
      expect(
        (await proxy(request("/", { accept: "text/markdown" }))).headers.has(
          "x-middleware-rewrite",
        ),
      ).toBe(false);
    } finally {
      app.isMainApp = true;
    }
  });

  it("routes MCP POSTs only on the main deployment", async () => {
    const request = new NextRequest("https://bestofjs.org/mcp", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    expect((await proxy(request)).headers.get("x-middleware-next")).toBe("1");
    app.isMainApp = false;
    try {
      expect((await proxy(request)).status).toBe(404);
    } finally {
      app.isMainApp = true;
    }
  });
});
describe("representation helpers", () => {
  it("keeps URL state", () => {
    expect(markdownURL("/?tags=react&tags=vue#top")).toBe(
      "/index.md?tags=react&tags=vue#top",
    );
    expect(markdownURL("https://bestofjs.org/projects/react?scope=all")).toBe(
      "https://bestofjs.org/projects/react.md?scope=all",
    );
    expect(markdownURL("/projects.md?page=2")).toBe("/projects.md?page=2");
    expect(
      searchParams(
        new Request("https://bestofjs.org/projects?tags=react&tags=vue"),
      ),
    ).toEqual({ tags: ["react", "vue"] });
  });
  it("sets canonical links without caching full responses", () => {
    const response = markdownResponse("# Projects", "/projects?tags=react");
    expect(response.headers.get("link")).toBe(
      '<https://bestofjs.org/projects?tags=react>; rel="canonical"',
    );
    expect(response.headers.get("cache-control")).toContain("no-store");
  });
  it("escapes untrusted catalog text", () => {
    expect(text("<script>\n[x]")).toBe("\\<script\\> \\[x\\]");
    expect(link("x", "https://example.com/a(b)")).toContain("a%28b%29");
  });
  it("links to monorepo package READMEs when packagePath is set", () => {
    expect(githubReadmeURL("facebook/react", "main", null)).toBe(
      "https://github.com/facebook/react#readme",
    );
    expect(githubReadmeURL("facebook/react", "main", "   ")).toBe(
      "https://github.com/facebook/react#readme",
    );
    expect(
      githubReadmeURL("facebook/react", "canary", "/packages/react/"),
    ).toBe(
      "https://github.com/facebook/react/tree/canary/packages/react#readme",
    );
    expect(githubReadmeURL("owner/repo", null, "packages/core")).toBe(
      "https://github.com/owner/repo/tree/main/packages/core#readme",
    );
  });
});
