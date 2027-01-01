import { and, desc, eq, lt } from "drizzle-orm";

import type { DB } from "../../index";
import { getProjectTrends } from "../projects/project-helpers";
import { type OneYearSnapshots, snapshotsSchema } from "./schema";
import { snapshots } from "./snapshots.sql";

export async function getRepoSnapshotTrends(
  db: DB,
  repo: { id: string; snapshots: OneYearSnapshots[] },
) {
  let yearRows = repo.snapshots;
  let trends = getProjectTrends(yearRows);

  // The initial window keeps most reads small. A missing baseline costs extra
  // lookups, but the repo/year index lets us stop as soon as we find one.
  while (trends.yearly === undefined) {
    const earliestLoaded = yearRows[0];
    const olderYear = await db.query.snapshots.findFirst({
      where: and(
        eq(snapshots.repoId, repo.id),
        earliestLoaded ? lt(snapshots.year, earliestLoaded.year) : undefined,
      ),
      orderBy: desc(snapshots.year),
      columns: { year: true, months: true },
    });
    if (!olderYear) break;

    yearRows = [...snapshotsSchema.parse([olderYear]), ...yearRows];
    trends = getProjectTrends(yearRows);
  }

  return { trends, hasSnapshots: yearRows.length > 0 };
}
