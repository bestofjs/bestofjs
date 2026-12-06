---
name: bestofjs
description: Find and compare JavaScript, TypeScript, and web-platform projects by how fast they gain GitHub stars, using Best of JS (bestofjs.org). Use when the user asks which library, framework, or tool to pick for a web development job, what is trending in the JavaScript ecosystem, whether a project is rising or fading, or for alternatives to a known project.
---

# Best of JS

Best of JS (https://bestofjs.org) is a human-curated catalog of open-source
projects for web development. It records the GitHub star count of every
project each day, so it reports star growth over time: stars gained over the
last day, week, month, and year.

That growth data is the reason to use it. The GitHub API gives the current
star total of a repository. It does not tell you which form library grew
fastest this month.

## When to use

- The user needs a tool for a web development job (a form library, a test
  runner, a bundler, a state manager, ...) and wants to know what developers
  are adopting now.
- The user asks what is trending in JavaScript, TypeScript, or a specific
  category.
- The user asks whether a project is gaining or losing momentum.
- The user wants alternatives to a project they already know.
- The user asks which projects grew most in a given past month.

Do not use it for:

- The current star total of one repository. Ask the GitHub API.
- Projects outside the web ecosystem. The catalog is curated, so a missing
  project says nothing about its quality.
- Security, license, or vulnerability checks.
- API documentation. Follow the README link on the project page.

## How to query

Fetch Markdown, not HTML. Every page below is public and needs no
authentication. Append `.md` to the page path, or send
`Accept: text/markdown`.

| Need | URL |
| --- | --- |
| Categories (tags) and their codes | `https://bestofjs.org/tags.md` |
| Projects of a category, ranked | `https://bestofjs.org/projects.md?tags=<code>&sort=<sort>` |
| Text search across the catalog | `https://bestofjs.org/projects.md?query=<text>` |
| One project | `https://bestofjs.org/projects/<slug>.md` |
| Trending across the catalog | `https://bestofjs.org/index.md` (yesterday), `/trends/weekly.md`, `/trends/monthly.md`, `/trends/yearly.md` |
| Top growers of a past month | `https://bestofjs.org/rankings/monthly/<year>/<month>.md` |
| Latest monthly ranking | `https://bestofjs.org/rankings/monthly.md` (redirects to the latest month) |

Values for `sort`:

- `daily`: stars gained over about 1 day
- `weekly`: stars gained over 7 days
- `monthly`: stars gained over about 30 days
- `yearly`: stars gained over about 365 days
  Windows end at the latest daily snapshot, not today. When a snapshot is
  missing, `daily` can be a two-day average and `monthly` or `yearly` can
  start from an older snapshot. Treat the figures as approximate.
- `trending`: blended momentum score
- `most-stars`: star total (default)
- `newest`: most recently added to the catalog
- `monthly-downloads`: npm downloads the last 30 days
- `last-commit`, `contributors`, `most-active`, `created`

Other parameters:

- Repeat `tags` to require several tags: `?tags=react&tags=form`.
- `page` for pagination. List responses include "Next page" links; follow
  them instead of building page URLs by hand.
- `scope=all` includes projects that are no longer active. When browsing,
  the default lists active projects only. A text `query` always searches the
  whole catalog, so its results can include deprecated, inactive, or cold
  projects; check each project page before recommending one.

## Workflow

1. Find the tag code. Fetch `/tags.md` and pick the tag that matches the
   job. Do not guess codes.
2. List the category by growth:
   `/projects.md?tags=<code>&sort=monthly`. Fetch it again with
   `sort=most-stars` when the user also cares about established projects.
3. Fetch `/projects/<slug>.md` for the two or three candidates worth
   comparing. Each page gives description, repository, tags, npm package,
   star total, and stars added per period.
4. Check the upstream repository or README before recommending a dependency.

## Reporting results

- Lead with growth, and say which period: "about +1,200 stars over 30 days".
  Give the star total as context, not as the ranking.
- Compare growth to size. A small project doubling in a month and a large one
  adding the same number of stars are different signals.
- Star growth shows current developer interest. It does not show quality,
  security, or fit. Say so when the user is choosing a dependency.
- Data is refreshed daily and can be delayed. Use the dates the pages report.
- Link the Best of JS project page (`https://bestofjs.org/projects/<slug>`)
  so the user can check the numbers.
