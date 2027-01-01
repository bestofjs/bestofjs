import { orderBy, uniq } from "es-toolkit";
import { z } from "zod";

import { schema } from "@repo/core";
import { TAGS_EXCLUDED_FROM_RANKINGS } from "@repo/core/constants";
import { eq, inArray } from "@repo/core/drizzle";
import { flattenSnapshots } from "@repo/core/services/projects";
import {
  getFirstSnapshotOfTheMonth,
  getLastSnapshotOfTheMonth,
  getMonthlyDelta,
  getNextMonth,
  normalizeDate,
  type Snapshot,
} from "@repo/core/services/snapshots";

import type { Repo } from "@/iteration-helpers/repo-processor";
import { createTask } from "@/task-runner";

import { type Category, fetchCategories } from "./categories";
import type { RisingStarsEntry } from "./rising-stars-types";

export const buildRisingStarsTask = createTask({
  name: "build-rising-stars",
  description: "Build Rising Stars data",
  flags: { year: { type: Number } },
  schema: z.object({ year: z.number() }),
  run: async (context, flags) => {
    const { year } = flags;
    const today = normalizeDate(new Date());

    const { data: allProjects, meta } = await context.processRepos(
      async (repo) => {
        const flattenedSnapshots = flattenSnapshots(repo.snapshots);
        const stars =
          today.year === year
            ? repo.stars
            : getNumberOfStarsAt(year, flattenedSnapshots);

        const creationDate = normalizeDate(repo.created_at);
        const createdThisYear = creationDate.year === year;
        const delta = getYearlyDelta(flattenedSnapshots, year, createdThisYear);

        const months = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
        const monthly = months.map((month) => {
          const date = { year, month };
          if (!createdThisYear || month !== creationDate.month) {
            return getMonthlyDelta(flattenedSnapshots, date).delta;
          }

          // A repo created this month started at 0 stars and has no day-1
          // snapshot. Use the star count on day 1 of next month, or the latest
          // snapshot while the launch month is still in progress.
          const nextMonthStart = getFirstSnapshotOfTheMonth(
            flattenedSnapshots,
            getNextMonth(date),
          );
          if (nextMonthStart?.day === 1) return nextMonthStart.stars;

          if (year === today.year && month === today.month) {
            return getLastSnapshotOfTheMonth(flattenedSnapshots, date)?.stars;
          }
          return undefined;
        });

        const entry = createRisingStarsEntry(repo);

        const data: RisingStarsEntry = {
          name: entry.name,
          slug: entry.slug,
          full_name: repo.full_name,
          description: entry.description,
          stars,
          delta,
          monthly,
          tags: entry.tags,
          owner_id: repo.owner_id,
          created_at: repo.created_at,
          ...(entry.url && { url: entry.url }),
          ...(entry.icon && { icon: entry.icon }),
        };
        return {
          meta: { processed: true, projectCount: repo.projects.length },
          data,
        };
      },
      {
        snapshots: "all",
        where: inArray(
          schema.repos.id,
          context.db
            .select({ repoId: schema.snapshots.repoId })
            .from(schema.snapshots)
            .where(eq(schema.snapshots.year, year)),
        ),
      },
    );

    const sortedEntries = orderBy(
      allProjects
        .filter((item) => item !== null)
        .filter((item) => item.delta > 0),
      ["delta"],
      ["desc"],
    );

    const categories = await fetchCategories(year);

    const entries = filterProjects(sortedEntries, categories);

    const allTags = await fetchTags();
    const tags = allTags.filter((tag) => isTagIncluded(tag.code, entries));

    context.logger.info(
      `${entries.length} entries included in Rising Stars, ${tags.length} tags`,
    );
    context.logger.info(
      entries.slice(0, 10).map((entry) => `${entry.name}: +${entry.delta}`),
    );

    await context.saveJSON(
      {
        date: new Date(),
        count: entries.length,
        projects: entries,
        tags,
      },
      "rising-stars.json",
    );

    return {
      meta: { count: entries.length, ...meta },
      data: null,
    };

    async function fetchTags() {
      return await context.db
        .select({
          name: schema.tags.name,
          code: schema.tags.code,
        })
        .from(schema.tags);
    }
  },
});

function getNumberOfStarsAt(year: number, snapshots: Snapshot[]) {
  return snapshots.find((snapshot) => snapshot.year === year + 1)?.stars || 0;
}

/**
 * Build a Rising Stars entry from a repo. When multiple projects share a repo,
 * join their names with "/", merge their tags, and take slug, logo, and URL
 * from the first project.
 */
function createRisingStarsEntry(repo: Repo) {
  const { projects } = repo;

  const firstProject = projects[0];
  if (!firstProject) {
    throw new Error(`Repo ${repo.full_name} should have one project at least`);
  }

  const getName = () => {
    return projects.map((p) => p.name).join("/");
  };

  const getDescription = () => {
    const repoDescription = repo.description;
    const fallback = firstProject.description;
    if (projects.length > 1) {
      return repoDescription || fallback;
    }
    return firstProject.overrideDescription
      ? firstProject.description
      : repoDescription || fallback;
  };

  const getURL = () => {
    if (firstProject.overrideURL) return firstProject.url;
    const homepage = repo.homepage;
    return homepage || firstProject.url;
  };

  const getTags = () => {
    if (projects.length === 1) {
      return firstProject.tags.map((tag) => tag.code);
    }
    return uniq(projects.flatMap((p) => p.tags.map((tag) => tag.code)));
  };

  return {
    name: getName(),
    description: getDescription(),
    slug: firstProject.slug,
    tags: getTags(),
    url: getURL() || undefined,
    icon: firstProject.logo || undefined,
  };
}

function getYearlyDelta(
  snapshots: Snapshot[],
  year: number,
  createdThisYear: boolean,
) {
  const finalSnapshot = getFinalSnapshot(snapshots, year);
  if (!finalSnapshot) return 0;
  const finalValue = finalSnapshot.stars;
  // Repos created during the target year started at 0 stars, even if their
  // first snapshot was recorded later in the year.
  const initialValue = createdThisYear
    ? 0
    : getInitialSnapshot(snapshots, year)?.stars || 0;

  const delta = finalValue - initialValue;
  return delta;
}

function getInitialSnapshot(snapshots: Snapshot[], year: number) {
  return snapshots.find((snapshot) => snapshot.year === year);
}

// Prefer the Jan 1 snapshot of the next year. Fall back to the last snapshot
// of the target year when building mid-year.
function getFinalSnapshot(snapshots: Snapshot[], year: number) {
  const firstSnapshotNextYear = getInitialSnapshot(snapshots, year + 1);
  if (firstSnapshotNextYear) {
    return firstSnapshotNextYear;
  }
  const reversedSnapshots = snapshots.slice();
  reversedSnapshots.reverse();
  return reversedSnapshots.find((snapshot) => snapshot.year === year);
}

function isTagIncluded(tagCode: string, entries: RisingStarsEntry[]) {
  return !!entries.find((entry) => entry.tags.includes(tagCode));
}

// Keep entries that qualify for "all" or any enabled category, preserving
// the input sort order.
function filterProjects(entries: RisingStarsEntry[], categories: Category[]) {
  const set = new Set();
  addEntriesFromOverallCategory();
  addEntriesFromCategories();
  return getFilteredEntries();

  function addEntriesFromOverallCategory() {
    const category = categories.find((category) => category.key === "all");
    if (!category) throw new Error("Category 'all' not found");
    const count = category.count;
    const selectedEntries = entries
      .filter((entry) => !isExcludedFromRankings(entry))
      .filter((entry) => hasNotOneOfTags(entry, category.excludedTags))
      .filter((entry) => filterExcludeEntryBySlug(entry, category.excluded))
      .slice(0, count);
    selectedEntries.forEach((entry) => set.add(entry.full_name));
  }

  function addEntriesFromCategories() {
    const subCategories = categories
      .filter((category) => category.key !== "all")
      .filter((category) => category.disabled !== true);
    subCategories.forEach((category) => {
      const selectedEntries = entries
        .filter((entry) => !isExcludedFromRankings(entry))
        .filter(
          (entry) =>
            hasOneOfTags(entry, category.tags || [category.key]) &&
            hasNotOneOfTags(entry, category.excludedTags),
        )
        .filter((entry) => filterExcludeEntryBySlug(entry, category.excluded))
        .slice(0, category.count);
      selectedEntries.forEach((entry) => {
        set.add(entry.full_name);
      });
    });
  }

  function getFilteredEntries() {
    const selectedEntries = entries.filter((entry) => set.has(entry.full_name));
    return selectedEntries;
  }
}

function hasOneOfTags(entry: RisingStarsEntry, tags: string[]) {
  if (!tags) return false;
  return entry.tags.some((tag) => tags.includes(tag));
}

function hasNotOneOfTags(entry: RisingStarsEntry, tags?: string[]) {
  if (!tags) return true;
  return !entry.tags.some((tag) => tags.includes(tag));
}

function filterExcludeEntryBySlug(entry: RisingStarsEntry, slugs?: string[]) {
  if (!slugs) return true;
  return !slugs.includes(entry.slug);
}

function isExcludedFromRankings(entry: RisingStarsEntry) {
  return TAGS_EXCLUDED_FROM_RANKINGS.some((tag) => entry.tags.includes(tag));
}
