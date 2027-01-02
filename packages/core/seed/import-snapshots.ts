import { parseArgs } from "node:util";
import { confirm } from "@clack/prompts";
import { DrizzleQueryError, sql } from "drizzle-orm";
import { chunk } from "es-toolkit";

import { projects, snapshots } from "../src/schema";
import { cleanSnapshotMonths } from "./clean-snapshot-months";
import { fetchAllSnapshots, getDateFromMongoValue } from "./read-data";

const snapshotImportFolder = "../mongodb-backup/collections-2024";
const firstYear = 2015;
const lastYear = 2023;
const batchSize = 250;

type SnapshotRow = typeof snapshots.$inferInsert;
type RowsByYear = Map<number, Map<string, SnapshotRow>>;

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      dryRun: { type: "boolean" },
      year: { type: "string", multiple: true },
    },
    allowPositionals: true,
  });
  const yearArgs = [...positionals, ...(values.year ?? [])];
  if (yearArgs.length > 1) {
    throw new Error(
      "Provide at most one year, using --year or a positional argument.",
    );
  }
  const [yearArg] = yearArgs;
  if (
    yearArg !== undefined &&
    (!/^\d{4}$/.test(yearArg) ||
      Number(yearArg) < firstYear ||
      Number(yearArg) > lastYear)
  ) {
    throw new Error(
      `Import year must be between ${firstYear} and ${lastYear}.`,
    );
  }
  const years = yearArg
    ? [Number(yearArg)]
    : Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);

  const url = process.env.POSTGRES_URL;
  if (!url) throw new Error("POSTGRES_URL is not set");
  console.log(`Target database host: ${new URL(url).host}`);

  const { withDatabase } = await import("../src/index");
  await withDatabase(async (db) => {
    const projectRepos = await db
      .selectDistinct({ repoId: projects.repoId })
      .from(projects);
    const { rowsByYear, missingProjects, empty } = await prepareImport(
      years,
      new Set(projectRepos.map(({ repoId }) => repoId)),
    );

    console.log(
      `Skipped ${missingProjects} rows for missing projects and ${empty} empty rows.`,
    );
    printCounts("Rows to import", rowsByYear);
    if (values.dryRun) {
      console.log("Dry run complete.");
      return;
    }
    if (!Array.from(rowsByYear.values()).some((rows) => rows.size)) return;

    if (!process.stdin.isTTY || !process.stdout.isTTY) {
      throw new Error(
        "An interactive terminal is required to confirm the import.",
      );
    }
    const confirmed = await confirm({
      message: "Upsert these snapshots into the target database?",
      initialValue: false,
    });
    if (confirmed !== true) {
      console.log("Import cancelled.");
      return;
    }

    await db.transaction(async (tx) => {
      for (const [year, rows] of Array.from(rowsByYear)) {
        for (const batch of chunk(Array.from(rows.values()), batchSize)) {
          const written = await tx
            .insert(snapshots)
            .values(batch)
            .onConflictDoUpdate({
              target: [snapshots.repoId, snapshots.year],
              set: { months: sql`excluded.months` },
            })
            .returning({
              repoId: snapshots.repoId,
              monthsIsArray: sql<boolean>`jsonb_typeof(${snapshots.months}) IS NOT DISTINCT FROM 'array'`,
            });

          if (written.length !== batch.length) {
            throw new Error(
              `Unexpected number of snapshot rows written for ${year}.`,
            );
          }
          const invalid = written.find((row) => row.monthsIsArray !== true);
          if (invalid) {
            throw new Error(
              `Snapshot months for ${invalid.repoId} in ${year} is not a JSON array.`,
            );
          }
        }
      }
    });
    printCounts("Rows imported", rowsByYear);
    console.log("Verified that imported months are JSON arrays.");
  });
}

async function prepareImport(years: number[], repoIds: Set<string>) {
  const rowsByYear: RowsByYear = new Map(
    years.map((year) => [year, new Map()]),
  );
  let missingProjects = 0;
  let empty = 0;

  for (const record of await fetchAllSnapshots(snapshotImportFolder)) {
    const rows = rowsByYear.get(record.year);
    if (!rows) continue;

    const repoId = record.project.$oid;
    if (!repoIds.has(repoId)) {
      missingProjects++;
      continue;
    }

    const months = cleanSnapshotMonths(record.year, record.months);
    if (!months.some((month) => month.snapshots.length)) {
      empty++;
      continue;
    }

    if (rows.has(repoId)) {
      throw new Error(
        `Duplicate snapshot record for ${repoId} in ${record.year}.`,
      );
    }
    rows.set(repoId, {
      repoId,
      year: record.year,
      months,
      createdAt: getDateFromMongoValue(record.createdAt) ?? undefined,
      updatedAt: getDateFromMongoValue(record.updatedAt),
    });
  }
  return { rowsByYear, missingProjects, empty };
}

function printCounts(label: string, rowsByYear: RowsByYear) {
  const count = Array.from(rowsByYear.values()).reduce(
    (total, rows) => total + rows.size,
    0,
  );
  console.log(`${label} (${count} total):`);
  for (const [year, rows] of Array.from(rowsByYear)) {
    console.log(`  ${year}: ${rows.size}`);
  }
}

main().catch((error: unknown) => {
  // Drizzle query errors include the full batch of JSON parameters.
  const cause = error instanceof DrizzleQueryError ? error.cause : error;
  console.error(cause instanceof Error ? cause.message : cause);
  process.exitCode = 1;
});
