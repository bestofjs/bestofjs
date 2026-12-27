# JavaScript Rising Stars

[JavaScript Rising Stars](https://risingstars.js.org/) is a yearly snapshot of
Best of JS data, with comments and stories about the year. It has been running
since 2016, with one edition per year.

It is a separate Astro site in its own repository, `javascript-risingstars`,
checked out next to this monorepo. It has no database access. It only reads
JSON files committed to its repository.

## Who owns what

| Best of JS (this repo)                 | Rising Stars (`javascript-risingstars`)              |
| -------------------------------------- | ---------------------------------------------------- |
| Projects, tags, daily star snapshots   | Categories: `src/content/categories/<year>.json`     |
| Yearly and monthly star deltas         | Comments and guest stories: `src/content/comments/`  |
| Script that generates the yearly data  | Generated data, committed as `data/<year>.json`      |

## From tags to categories

Tags are the main connection. Projects are tagged in Best of JS, and each Rising
Stars category groups one or more of those tags:

```json
{
  "key": "build",
  "tags": ["build", "lint", "formatter"],
  "count": 10
}
```

- `tags`: a project needs at least one of them. Defaults to the category `key`.
- `excludedTags`, `excluded`: tag codes and project slugs to leave out.
- `count`: number of projects to include, ranked by stars gained over the year.
- `all` is the overall ranking. It ignores `tags`.

Projects with a tag listed in `TAGS_EXCLUDED_FROM_RANKINGS` in
`packages/core/src/constants.ts` are left out of every category.

Keep in mind when changing Best of JS:

- Renaming or removing a tag code can silently empty a category. Search the
  current year's categories file first.
- Adding or removing a tag assignment can move a project in or out of a
  category.
- Rising Stars uses project slugs in `excluded`, in links back to Best of JS,
  and as `{slug}` placeholders in comments.

Past editions keep their own data and categories, so their rankings don't change
unless the data is generated again. Only their links to Best of JS depend on
current slugs.

## Scripts

Both are run manually from the monorepo root, and need the database.

**1. `fetch-missing-snapshots`** estimates the monthly star counts of a project
before its repository was added to Best of JS. Run it for popular projects added
during the year. See
[Backfilling missing snapshots](../architecture/backend-app.md#backfilling-missing-snapshots).

```bash
bun run apps/backend/src/cli.ts fetch-missing-snapshots --slug <slug> --year 2026
```

**2. `build-rising-stars`** reads the snapshots and the categories file from the
sibling `javascript-risingstars` folder, then writes the selected projects and
their tags to `apps/backend/build/rising-stars.json`, which is not committed.
That output becomes `data/<year>.json` in the other repository.

```bash
bun run apps/backend/src/cli.ts build-rising-stars --year 2026
```

The site applies the same categories file to the generated data. After changing
tags or categories, run the build again. The data only contains the projects
selected at build time.
