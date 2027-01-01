import { asc, gte } from "drizzle-orm";

import { snapshots } from "./snapshots.sql";
import type { SnapshotMode } from "./types";
import { getRecentSnapshotStartYear } from "./utils";

export function snapshotRelation(mode: SnapshotMode = "recent") {
  if (mode === "none") return undefined;

  return {
    where:
      mode === "recent"
        ? gte(snapshots.year, getRecentSnapshotStartYear())
        : undefined,
    orderBy: asc(snapshots.year),
    columns: { year: true, months: true },
  } as const;
}
