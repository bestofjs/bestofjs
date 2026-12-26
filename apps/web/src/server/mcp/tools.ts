import type {
  CallToolResult,
  JSONObject,
  McpServer,
} from "@modelcontextprotocol/server";
import { z } from "zod";

import {
  getProjectDescription,
  getProjectURL,
} from "@repo/core/services/projects";
import {
  projectSlugSchema,
  tagCodeSchema,
  trendsSortKeySchema,
} from "@repo/core/shared-schemas";

import { getProjectDetailsData } from "@/app/projects/[slug]/page-data";
import { fetchPageData } from "@/app/projects/page-data";
import { TrendsProjectSearchStateParser } from "@/app/projects/trends-project-search-state";
import { getCachedMonthlyRankings } from "@/app/rankings/monthly/page-data";
import { getTagsData } from "@/app/tags/page-data";
import { rankAndFilterTags } from "@/app/tags/tag-search";
import { currentApp } from "@/config/apps";
import { APP_CANONICAL_URL } from "@/config/site";

const searchStateParser = new TrendsProjectSearchStateParser();
const annotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const MAX_PAGE = 50;
const querySchema = z.string().max(100).optional();
const tagSchema = z.object({ code: z.string(), name: z.string() });
const growthSchema = z.object({
  daily: z.number().int().nullable(),
  weekly: z.number().int().nullable(),
  monthly: z.number().int().nullable(),
  yearly: z.number().int().nullable(),
});
const projectSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  url: z.url().describe("Best of JS project page"),
  repositoryUrl: z.url(),
  websiteUrl: z.string().nullable(),
  tags: z.array(tagSchema),
  stars: z.number().int().nullable(),
  starGrowth: growthSchema.describe(
    "GitHub stars added over about 1, 7, 30, and 365 days, respectively. A value is null when the trend is unavailable, including for repositories no longer tracked.",
  ),
});

export function registerTools(server: McpServer) {
  server.registerTool(
    "search_projects",
    {
      description:
        "Find web development tools and libraries in the curated catalog, and compare their recent star growth with the daily, weekly, monthly, or yearly sort. Use it for momentum and discovery, not for a single repository's star total, security audits, or API documentation. Filter by tag codes from list_tags; projects must match all tags. Inactive projects are hidden unless scope is all; a text query always searches the full catalog. Defaults to most-stars and returns 30 projects per page.",
      annotations,
      inputSchema: z.strictObject({
        query: querySchema,
        tags: z.array(tagCodeSchema.max(64)).max(10).optional(),
        sort: trendsSortKeySchema.optional(),
        scope: z
          .enum(["active", "all"])
          .optional()
          .describe(
            "active (default) hides inactive projects; all includes them. Ignored when query is set.",
          ),
        page: z.number().int().min(1).max(MAX_PAGE).optional(),
      }),
      outputSchema: z.object({
        projects: z.array(projectSchema),
        page: z.number().int(),
        total: z.number().int(),
        nextPage: z.number().int().nullable(),
      }),
    },
    (input) =>
      catalogResult(async () => {
        const { searchState } = searchStateParser.parse(input);
        const { page, limit } = searchState;
        const { projects, total } = await fetchPageData(
          searchState,
          currentApp,
        );
        return {
          projects: projects.map(summarizeProject),
          page,
          total,
          nextPage: page < MAX_PAGE && page * limit < total ? page + 1 : null,
        };
      }),
  );

  server.registerTool(
    "get_project",
    {
      description:
        "Look up a catalog project by its Best of JS slug to see recent star growth, categories, and npm packages. Use the repository for API documentation, security information, and its current star count.",
      annotations,
      inputSchema: z.strictObject({ slug: projectSlugSchema.max(100) }),
      outputSchema: z.object({
        project: projectSchema.extend({
          packages: z.array(z.object({ name: z.string(), url: z.url() })),
        }),
      }),
    },
    ({ slug }) =>
      catalogResult(async () => {
        const project = await getProjectDetailsData(slug);
        if (!project) return null;
        const { full_name, stars, trends } = project.repo;
        return {
          project: {
            ...summarizeProject({
              ...project,
              description: getProjectDescription(project),
              url: getProjectURL(project),
              full_name,
              stars: trends?.stars ?? stars,
              trends: trends ?? {},
            }),
            packages: project.packages.map(({ name }) => ({
              name,
              url: `https://www.npmjs.com/package/${name}`,
            })),
          },
        };
      }, "Project not found. Use search_projects to find its Best of JS slug."),
  );

  server.registerTool(
    "list_tags",
    {
      description:
        "Find catalog categories and their project counts. Search by category name, code, or description, then pass the returned codes to search_projects. Counts include inactive projects; use scope all in search_projects to list them.",
      annotations,
      inputSchema: z.strictObject({ query: querySchema }),
      outputSchema: z.object({
        tags: z.array(tagSchema.extend({ projectCount: z.number().int() })),
      }),
    },
    ({ query = "" }) =>
      catalogResult(async () => {
        const tags = await getTagsData(currentApp);
        return {
          tags: rankAndFilterTags(tags, query).map(({ code, name, count }) => ({
            code,
            name,
            projectCount: count,
          })),
        };
      }),
  );

  server.registerTool(
    "get_monthly_ranking",
    {
      description:
        "Find which web development projects gained the most GitHub stars in an archived calendar month. Use search_projects with sort monthly for rolling 30-day growth.",
      annotations,
      inputSchema: z
        .strictObject({
          year: z.number().int().min(2016).max(9999),
          month: z.number().int().min(1).max(12),
        })
        .refine(({ year, month }) => {
          const now = new Date();
          return (
            year * 12 + month <= now.getUTCFullYear() * 12 + now.getUTCMonth()
          );
        }, "Choose a completed calendar month."),
      outputSchema: z.object({
        year: z.number().int(),
        month: z.number().int(),
        projects: z.array(
          projectSchema.extend({ starsAddedInMonth: z.number().int() }),
        ),
      }),
    },
    (date) =>
      catalogResult(async () => {
        const ranking = await getCachedMonthlyRankings(date, 50, currentApp);
        if (!ranking) return null;
        return {
          year: ranking.year,
          month: ranking.month,
          projects: ranking.projects.map((project) => ({
            ...summarizeProject(project),
            starsAddedInMonth: project.score,
          })),
        };
      }, "No monthly ranking is available for that date."),
  );
}

function summarizeProject(project: {
  slug: string;
  name: string;
  description: string;
  url: string | null;
  full_name: string;
  tags: z.infer<typeof tagSchema>[];
  stars: number | null;
  trends: Partial<z.infer<typeof growthSchema>>;
}): z.infer<typeof projectSchema> {
  const { slug, name, description, full_name, tags, stars, trends } = project;
  return {
    slug,
    name,
    description,
    url: `${APP_CANONICAL_URL}/projects/${encodeURIComponent(slug)}`,
    repositoryUrl: `https://github.com/${full_name}`,
    websiteUrl: project.url || null,
    tags: tags.map(({ code, name }) => ({ code, name })),
    stars,
    starGrowth: {
      daily: trends.daily ?? null,
      weekly: trends.weekly ?? null,
      monthly: trends.monthly ?? null,
      yearly: trends.yearly ?? null,
    },
  };
}

async function catalogResult(
  load: () => Promise<JSONObject | null>,
  missingMessage = "Catalog data not found.",
): Promise<CallToolResult> {
  try {
    const result = await load();
    if (!result) {
      return {
        isError: true,
        content: [{ type: "text", text: missingMessage }],
      };
    }
    return {
      structuredContent: result,
      content: [{ type: "text", text: JSON.stringify(result) }],
    };
  } catch (error) {
    // The SDK exposes thrown tool errors to clients, including database errors.
    console.error("MCP catalog read failed", error);
    return {
      isError: true,
      content: [
        { type: "text", text: "Catalog data is temporarily unavailable." },
      ],
    };
  }
}
