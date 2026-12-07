import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import { tagCodeSchema, trendsSortKeySchema } from "@repo/core/shared-schemas";

import { fetchPageData } from "@/app/projects/page-data";
import { TrendsProjectSearchStateParser } from "@/app/projects/trends-project-search-state";
import { currentApp } from "@/config/apps";
import { APP_CANONICAL_URL } from "@/config/site";

const maxPage = 100;
const maxPageSize = 30;
const maxDescriptionLength = 400;
const searchStateParser = new TrendsProjectSearchStateParser();

export const searchProjectsInputSchema = z.strictObject({
  query: z.string().max(200).optional().describe("Project search text."),
  tags: z
    .array(tagCodeSchema.max(64))
    .max(10)
    .optional()
    .describe("Tag codes. A project must match every supplied tag."),
  sort: z
    .enum([...trendsSortKeySchema.options, "total"])
    .optional()
    .describe(
      "The Projects page sort order. Defaults to most-stars. Use total as an alias for most-stars.",
    ),
  page: z.number().int().min(1).max(maxPage).optional(),
  limit: z
    .number()
    .int()
    .min(1)
    .max(maxPageSize)
    .optional()
    .describe("Results per page. Defaults to 30."),
});

const starDelta = z.number().int().nullable();

const searchProjectsOutputSchema = z.strictObject({
  projects: z
    .array(
      z.strictObject({
        slug: z.string(),
        name: z.string(),
        description: z.string(),
        url: z.url(),
        stars: z.number().int().nonnegative(),
        trends: z.strictObject({
          daily: starDelta,
          weekly: starDelta,
          monthly: starDelta,
          yearly: starDelta,
        }),
      }),
    )
    .max(maxPageSize),
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1).max(maxPage),
  limit: z.number().int().min(1).max(maxPageSize),
  nextPage: z.number().int().min(1).max(maxPage).nullable(),
});

export function registerBestOfJsTools(server: McpServer) {
  server.registerTool(
    "search_projects",
    {
      title: "Search Best of JS projects",
      description:
        "Find JavaScript and web projects in the public Best of JS catalog by text or tags. Use for project discovery and GitHub star growth over time.",
      inputSchema: searchProjectsInputSchema,
      outputSchema: searchProjectsOutputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    searchProjects,
  );
}

export async function searchProjects(
  input: z.output<typeof searchProjectsInputSchema>,
) {
  const { searchState } = searchStateParser.parse({
    ...input,
    sort: input.sort === "total" ? "most-stars" : input.sort,
  });
  const { page, limit } = searchState;

  try {
    const { projects, total } = await fetchPageData(searchState, currentApp);
    const result = searchProjectsOutputSchema.parse({
      projects: projects.map(({ slug, name, description, stars, trends }) => ({
        slug,
        name,
        description: Array.from(description)
          .slice(0, maxDescriptionLength)
          .join(""),
        url: new URL(`/projects/${encodeURIComponent(slug)}`, APP_CANONICAL_URL)
          .href,
        stars,
        trends: {
          daily: trends.daily ?? null,
          weekly: trends.weekly ?? null,
          monthly: trends.monthly ?? null,
          yearly: trends.yearly ?? null,
        },
      })),
      total,
      page,
      limit,
      nextPage: page < maxPage && page * limit < total ? page + 1 : null,
    });

    return {
      structuredContent: result,
      content: [{ type: "text" as const, text: JSON.stringify(result) }],
    };
  } catch {
    return {
      isError: true,
      content: [
        { type: "text" as const, text: "Project search is unavailable." },
      ],
    };
  }
}
