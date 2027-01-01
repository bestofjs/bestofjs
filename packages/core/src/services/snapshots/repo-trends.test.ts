import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";

import type { DB } from "../../index";
import { getRepoSnapshotTrends } from "./repo-trends";
import type { OneYearSnapshots } from "./schema";
import { describe, expect, test } from "bun:test";

const repoId = "repo-1";

function snapshotYear(year: number, month: number, day: number, stars: number) {
  return { year, months: [{ month, snapshots: [{ day, stars }] }] };
}

function mockSnapshotQueries(olderRows: OneYearSnapshots[] = []) {
  const rows = [...olderRows];
  const lookups: unknown[][] = [];
  const dialect = new PgDialect();
  const db = {
    query: {
      snapshots: {
        findFirst: async ({ where }: { where: SQL }) => {
          lookups.push(dialect.sqlToQuery(where).params);
          return rows.shift();
        },
      },
    },
  } as unknown as DB;
  return { db, lookups };
}

describe("getRepoSnapshotTrends", () => {
  test("loads the previous year for a stale reference snapshot", async () => {
    const { db, lookups } = mockSnapshotQueries([
      snapshotYear(2025, 12, 29, 1000),
    ]);
    const result = await getRepoSnapshotTrends(db, {
      id: repoId,
      snapshots: [snapshotYear(2026, 12, 29, 1025)],
    });

    expect(result.trends.yearly).toBe(25);
    expect(result.hasSnapshots).toBe(true);
    expect(lookups).toEqual([[repoId, 2026]]);
  });

  test("uses a baseline more than 400 days before the latest sample", async () => {
    const { db, lookups } = mockSnapshotQueries([
      snapshotYear(2025, 12, 31, 1000),
    ]);
    const { trends } = await getRepoSnapshotTrends(db, {
      id: repoId,
      snapshots: [
        snapshotYear(2026, 12, 1, 1010),
        snapshotYear(2027, 2, 5, 1025),
      ],
    });

    expect(trends.yearly).toBe(25);
    expect(lookups).toEqual([[repoId, 2026]]);
  });

  test("continues past an older year whose samples are too recent", async () => {
    const { db, lookups } = mockSnapshotQueries([
      snapshotYear(2025, 12, 31, 1010),
      snapshotYear(2023, 6, 1, 1000),
    ]);
    const { trends } = await getRepoSnapshotTrends(db, {
      id: repoId,
      snapshots: [snapshotYear(2026, 12, 29, 1025)],
    });

    expect(trends.yearly).toBe(25);
    expect(lookups).toEqual([
      [repoId, 2026],
      [repoId, 2025],
    ]);
  });

  test("uses the latest stored year when all snapshot rows are stale", async () => {
    const { db, lookups } = mockSnapshotQueries([
      snapshotYear(2024, 2, 2, 150),
      snapshotYear(2023, 1, 29, 100),
    ]);
    const result = await getRepoSnapshotTrends(db, {
      id: repoId,
      snapshots: [],
    });

    expect(result.trends.yearly).toBe(50);
    expect(result.hasSnapshots).toBe(true);
    expect(lookups).toEqual([[repoId], [repoId, 2024]]);
  });

  test("makes no extra query when the yearly delta is already available", async () => {
    const { db, lookups } = mockSnapshotQueries();
    const { trends } = await getRepoSnapshotTrends(db, {
      id: repoId,
      snapshots: [
        snapshotYear(2026, 2, 4, 1000),
        snapshotYear(2027, 2, 4, 1000),
      ],
    });
    expect(trends.yearly).toBe(0);
    expect(lookups).toEqual([]);
  });

  test("stops after an unsuccessful lookup for a newly sampled repo", async () => {
    const { db, lookups } = mockSnapshotQueries();
    const { trends } = await getRepoSnapshotTrends(db, {
      id: repoId,
      snapshots: [snapshotYear(2027, 2, 5, 1025)],
    });

    expect(trends.yearly).toBeUndefined();
    expect(lookups).toEqual([[repoId, 2027]]);
  });

  test("reports missing history when the repo has never been sampled", async () => {
    const { db, lookups } = mockSnapshotQueries();
    const { hasSnapshots } = await getRepoSnapshotTrends(db, {
      id: repoId,
      snapshots: [],
    });

    expect(hasSnapshots).toBe(false);
    expect(lookups).toEqual([[repoId]]);
  });
});
