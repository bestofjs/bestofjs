# Seed scripts

These scripts load data from the previous MongoDB database into Postgres.

## Import tags and projects

- Export the `projects` and `tags` collections from MongoDB as JSON files using the default "Export Data" options.
- Specify the path of the folder that contains the JSON data in the .env file. E.g. `MONGODB_DATA_FOLDER=../mongodb-backup/collections-2024`
- Import tags from `tags.json` file running `bun run packages/core/seed/import-tags.ts`
- Import projects from `projects.json` file running `bun run packages/core/seed/import-projects.ts`

## Import historical snapshots

The script reads `../mongodb-backup/collections-2024/bestofjs-db1.snapshots.json`
relative to the repository root. Edit `snapshotImportFolder` in
`import-snapshots.ts` if the export moves. From the repository root, run:

```sh
bun run packages/core/seed/import-snapshots.ts --dryRun
bun run packages/core/seed/import-snapshots.ts
```

Bun loads `.env.development` by default. With `NODE_ENV=production`, it
loads `.env.production`. An exported `POSTGRES_URL` takes precedence over
either file, so check the displayed host before confirming.

The dry run queries the target database for existing projects and reports the
rows it would import per year. The January 1, 2027 dump yields 14,298 rows,
including 2,802 for 2023. Compare the counts before running the import.

The script imports 2015 to 2023 inclusive. Use `--year 2023` (or positional
`2023`) to import only that year. The script displays the target host and
requires interactive confirmation before upserting. Existing snapshot rows for
the selected years and repositories receive the cleaned export data. The
transaction verifies that every imported `months` value is a JSON array.

Before importing into production, check historical snapshots in the local
admin app, compare trends in the web app, back up production, and check that
production has room for the additional history. In the January 1 dump,
Britecharts was the only project whose public trend calculations changed. Its
restored 2023 history supplies a baseline for both quarterly and yearly trends.

```sh
NODE_ENV=production bun run packages/core/seed/import-snapshots.ts --dryRun
NODE_ENV=production bun run packages/core/seed/import-snapshots.ts
```

After the production import, repair the known JSON strings from 2024 separately
and check the stored type across all years:

```sql
UPDATE snapshots
SET months = (months #>> '{}')::jsonb
WHERE year = 2024 AND jsonb_typeof(months) = 'string';

SELECT year, count(*)
FROM snapshots
WHERE jsonb_typeof(months) IS DISTINCT FROM 'array'
GROUP BY year
ORDER BY year;
```
