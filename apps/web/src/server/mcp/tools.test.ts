import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchPageData } = vi.hoisted(() => ({ fetchPageData: vi.fn() }));
vi.mock("@/config/apps", () => ({
  currentApp: "main",
  isMainApp: true,
  showExcludedTagsByDefault: false,
}));
vi.mock("@repo/core/services/projects", () => ({}));
vi.mock("@/app/projects/page-data", () => ({ fetchPageData }));
vi.mock("@/app/projects/[slug]/page-data", () => ({}));
vi.mock("@/app/rankings/monthly/page-data", () => ({}));
vi.mock("@/app/tags/page-data", () => ({}));

import { POST } from "@/app/mcp/route";
import { TrendsProjectSearchStateParser } from "@/app/projects/trends-project-search-state";

const project = {
  slug: "react",
  name: "React",
  description: "UI library",
  url: "https://react.dev",
  full_name: "facebook/react",
  tags: [],
  stars: 10,
  trends: { weekly: 1 },
};

async function search(args: Record<string, unknown>) {
  const response = await POST(
    new Request("https://bestofjs.org/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: "search_projects", arguments: args },
      }),
    }),
  );
  const data = (await response.text()).match(/^data: (.+)$/m)?.[1];
  return JSON.parse(data ?? "{}").result;
}

describe("search_projects", () => {
  beforeEach(() => {
    fetchPageData.mockReset();
    fetchPageData.mockResolvedValue({ projects: [project], total: 31 });
  });

  it("uses the same search state as /projects", async () => {
    const result = await search({
      tags: ["react"],
      sort: "weekly",
      scope: "all",
    });
    const { searchState } = new TrendsProjectSearchStateParser().parse({
      tags: "react",
      sort: "weekly",
      scope: "all",
    });
    expect(fetchPageData).toHaveBeenCalledWith(searchState, "main");
    expect(result.structuredContent).toMatchObject({
      projects: [
        { description: "UI library", websiteUrl: "https://react.dev" },
      ],
      nextPage: 2,
    });
  });

  it("returns a null nextPage on the last page", async () => {
    const result = await search({ page: 2 });
    expect(result.structuredContent.nextPage).toBeNull();
  });

  it.each([
    { sort: "unknown" },
    { scope: "unknown" },
    { page: 51 },
    { query: "a".repeat(101) },
    { tags: Array(11).fill("react") },
  ])("rejects invalid input %#", async (args) => {
    expect((await search(args)).isError).toBe(true);
    expect(fetchPageData).not.toHaveBeenCalled();
  });
});
