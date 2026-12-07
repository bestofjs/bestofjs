import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { POST } from "@/app/mcp/route";
import { fetchPageData } from "@/app/projects/page-data";

import { searchProjects, searchProjectsInputSchema } from ".";

vi.mock("@/app/projects/page-data", () => ({ fetchPageData: vi.fn() }));
vi.mock("@/config/apps", () => ({
  currentApp: "main",
  isMainApp: true,
  showExcludedTagsByDefault: true,
}));

const project = {
  slug: "react",
  name: "React",
  description: "A library for user interfaces.",
  full_name: "facebook/react",
  owner_id: 69631,
  url: "https://react.dev",
  added_at: "2015-01-01",
  created_at: "2013-05-24",
  pushed_at: "2026-11-28",
  contributor_count: 1,
  stars: 250_000,
  trends: { weekly: 200, monthly: 800 },
  npm: "react",
  downloads: 1,
  logo: "",
  status: "active",
  tags: [],
  activityScore: 1,
} as const;

describe("search_projects", () => {
  it("calls the public search loader through MCP and returns only public result fields", async () => {
    vi.mocked(fetchPageData).mockResolvedValueOnce({
      projects: [{ ...project, tags: [] }],
      total: 3,
      selectedTags: [],
      relevantTags: [],
    });

    const protocolVersion = "2026-07-28";
    const response = await POST(
      new Request("https://bestofjs.org/mcp", {
        method: "POST",
        headers: {
          accept: "application/json, text/event-stream",
          "content-type": "application/json",
          "mcp-method": "tools/call",
          "mcp-name": "search_projects",
          "mcp-protocol-version": protocolVersion,
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: {
            name: "search_projects",
            arguments: {
              query: "render",
              tags: ["react"],
              sort: "weekly",
              page: 2,
              limit: 1,
            },
            _meta: {
              "io.modelcontextprotocol/protocolVersion": protocolVersion,
              "io.modelcontextprotocol/clientInfo": {
                name: "test-client",
                version: "1.0.0",
              },
              "io.modelcontextprotocol/clientCapabilities": {},
            },
          },
        }),
      }),
    );

    expect(fetchPageData).toHaveBeenLastCalledWith(
      {
        query: "render",
        tags: ["react"],
        sort: "weekly",
        page: 2,
        limit: 1,
        scope: "active",
        ai: "1",
      },
      "main",
    );
    const result = {
      projects: [
        {
          slug: "react",
          name: "React",
          description: "A library for user interfaces.",
          url: "https://bestofjs.org/projects/react",
          stars: 250_000,
          trends: { daily: null, weekly: 200, monthly: 800, yearly: null },
        },
      ],
      total: 3,
      page: 2,
      limit: 1,
      nextPage: 3,
    };
    expect(response.status).toBe(200);
    const body = await response.text();
    const message = response.headers
      .get("content-type")
      ?.includes("text/event-stream")
      ? body
          .split("\n")
          .find((line) => line.startsWith("data: {"))
          ?.slice(6)
      : body;
    const rpc = JSON.parse(message ?? "{}");
    expect(rpc.id).toBe(1);
    expect(rpc.result.structuredContent).toEqual(result);
    expect(rpc.result.content).toEqual([
      { type: "text", text: JSON.stringify(result) },
    ]);
  });

  it("returns a stable empty page and applies the normal defaults", async () => {
    vi.mocked(fetchPageData).mockResolvedValueOnce({
      projects: [],
      total: 0,
      selectedTags: [],
      relevantTags: [],
    });

    expect(await searchProjects({})).toMatchObject({
      structuredContent: {
        projects: [],
        total: 0,
        page: 1,
        limit: 30,
        nextPage: null,
      },
    });
    expect(fetchPageData).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort: "most-stars", scope: "active" }),
      "main",
    );
  });

  it("advertises total and most-stars and maps the alias to the website sort", async () => {
    const schema = z.toJSONSchema(searchProjectsInputSchema, { io: "input" });
    expect(schema.properties?.sort).toMatchObject({
      enum: expect.arrayContaining(["total", "most-stars"]),
    });
    vi.mocked(fetchPageData).mockResolvedValueOnce({
      projects: [],
      total: 0,
      selectedTags: [],
      relevantTags: [],
    });

    await searchProjects(searchProjectsInputSchema.parse({ sort: "total" }));
    expect(fetchPageData).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort: "most-stars" }),
      "main",
    );
  });

  it.each([
    { page: 0 },
    { page: 101 },
    { page: 1.5 },
    { limit: 31 },
    { query: "x".repeat(201) },
    { tags: ["INVALID"] },
    { tags: Array(11).fill("react") },
    { sort: "unknown-sort" },
    { scope: "all" },
  ])("rejects unsupported input %j", (input) => {
    expect(searchProjectsInputSchema.safeParse(input).success).toBe(false);
  });

  it("does not expose backend errors to callers", async () => {
    vi.mocked(fetchPageData).mockRejectedValueOnce(
      new Error("database connection details"),
    );
    expect(await searchProjects({})).toEqual({
      isError: true,
      content: [{ type: "text", text: "Project search is unavailable." }],
    });
  });
});
