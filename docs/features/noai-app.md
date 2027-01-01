# "No AI" edition

Spike for issue #459. Branch: `noai`.

## Problem

- AI projects dominate Hot Projects, Recently Added, and monthly rankings.
- Some readers want Best of JS with AI projects omitted entirely, while AI projects still belong in the main catalog.
- A `/no-ai` route prefix or a separate app would duplicate routing, layouts, and data loading for a site that is ~99% identical.

## Strategy: one codebase, two deployments

- `BESTOFJS_APP` (`main` | `noai`) selects the variant for a deployment.
- `apps/web/src/config/apps.ts` maps that key to excluded tag codes, header badge label, and canonical host. Nothing else in the codebase branches on the app.
- `@repo/core` stays app-agnostic: listing, tag, tag-count, and related-tag queries accept an `excludedTagCodes` parameter that any consumer (including the admin app) can pass.
- `apps/web/src/app/db.ts` is a data façade that pre-binds the deployment's excluded tags to every listing query in one place, so individual pages cannot forget to pass them.
- Editorial exclusions (`TAGS_EXCLUDED_FROM_RANKINGS`) and deployment exclusions are merged.
- Tag counts exclude hidden projects too, so a tag's count matches its listing.
- `/projects` supports `?ai=1|0` (modelled on the existing `scope` filter). Both deployments expose the same control with opposite defaults.
- Project detail pages are identical on both deployments and read `@repo/core` directly instead of the façade. Keeping them app-independent lets `?ai=1` work coherently, preserves package dependency graphs, and keeps the route's file-level `"use cache"` keyed by slug alone (no `app` parameter or `cacheTagForApp`).

## Naming

Call the two deployments **variants** of the same app:

| Concept | Value | Where |
| --- | --- | --- |
| Env var | `BESTOFJS_APP=main` \| `noai` | Vercel env, `env.mjs` |
| Registry key | `webApps.MAIN` / `webApps.NOAI` | `config/apps.ts` |
| Brand name | "Best of JS" on both | body copy, `og:title` |
| Display name | "Best of JS" / "Best of JS (No AI)" | `<title>` (`appDisplayName`) |
| Badge | none / "No AI" | header |
| Host | `bestofjs.org` / `noai.bestofjs.org` | `hostByApp` |

Conventions:

- `main` is the unmarked default (no badge, no title suffix).
- Use `noai` (one word, lowercase) everywhere in code, env, and host. Env validation rejects `no-ai` and `noAI`.
- Avoid "mode", "flavor", and "flag" in code names while this is a deployment identity rather than a runtime toggle.

## Vercel setup

- Both deployments build from the same repo and commit; the `noai` deployment sets `BESTOFJS_APP=noai`.
- Spike setup: set `BESTOFJS_APP=noai` in Vercel scoped to the Preview environment / `noai` branch. Long term: a second Vercel project on the same repo with Production env `BESTOFJS_APP=noai` and custom domain `noai.bestofjs.org`.
- When unset, `BESTOFJS_APP` defaults to `main`. Any unknown value fails env validation and stops the build so a typo cannot silently serve AI projects on the No AI site.
- `BESTOFJS_APP` is listed in `turbo.json` `env` so Turbo caches each variant separately.
- `next.config.ts` logs the active app name at build time.
- Next.js `"use cache"` does not include module-scope values in the cache key, so any cached function whose output depends on the variant must take `app` as a parameter and tag via `cacheTagForApp()` (`@/server/cache`).
- Backend, DB, and static JSON are shared; filtering happens at read time.

## Not in this spike

- Cross-links and explanatory UI copy beyond a header badge and a link to the other host in the home intro.
- Per-deployment `APP_CANONICAL_URL`, sitemap, or `alternates.canonical` (see Indexing).
- Hall of Fame and the global project count.
- Excluding tags beyond `ai`. Specialized AI tags (`skills`, `mcp`, `ai-agent-framework`, etc.) have `ai` as their parent, so excluding `ai` hides them too. See `docs/tagging/domains/ai.md`.

## Indexing

Only the `main` deployment is indexed while the variant's long-term future is undecided:

- `robots.ts` returns `disallow: "/"` on non-main deployments and the normal `allow` + sitemap on `main`.
- `APP_CANONICAL_URL` and `sitemap.ts` stay hardcoded to `https://bestofjs.org`. `og:url` on variant pages also points to `bestofjs.org`.
- No `alternates.canonical` tags are emitted.
- To make the variant indexable later, change `APP_CANONICAL_URL` to `` `https://${hostByApp[currentApp]}` ``; `robots.ts`, `sitemap.ts`, and `og:url` follow automatically, and `alternates.canonical` can be decided separately.

Agent Markdown (`.md`, `/llms.txt`, `Accept: text/markdown`) runs on the `main` deployment only. See [`markdown-for-agents.md`](./markdown-for-agents.md).

## Daily refresh

Each deployment has its own cache and build, so the daily pipeline targets both:

- `/api/revalidate` calls `revalidateTag(tag, { expire: 0 })` so stale daily numbers are never served, which means entries are emptied rather than warmed. The daily Vercel build repopulates the prerendered set (home, `/trends/*`, `/projects`, and hot slugs from `generateStaticParams`) so the first visitor does not pay the cold render cost.
  - Open alternative: replace the builds with a warming pass that GETs those URLs on each `WEBAPP_URLS` target (needs verification against how Next repopulates these entries).
  - Skipping the daily build on `noai` was rejected because low traffic makes cold hits more likely per visitor and diverges deployment behavior.
- `WEBAPP_URLS`: comma-separated list of deployments to revalidate (e.g. `https://bestofjs.org,https://noai.bestofjs.org`). Falls back to `WEBAPP_URL`, then `https://bestofjs.org`. One failing target does not stop the others; the task only throws if every target fails for a tag.
- `FRONTEND_BUILD_WEB_HOOK` and `FRONTEND_NOAI_BUILD_WEB_HOOK`: separate Vercel deploy hooks (kept separate because hook URLs are opaque tokens that are easy to duplicate by mistake). `FRONTEND_BUILD_WEB_HOOK` is required and its failure fails the task. `FRONTEND_NOAI_BUILD_WEB_HOOK` is optional (unset = skip) and its failure is logged only.
- Where to set them:
  - Static API Vercel project env (runs `static-api-daily` / `trigger-build-webapp`): `WEBAPP_URLS`, `FRONTEND_BUILD_WEB_HOOK`, `FRONTEND_NOAI_BUILD_WEB_HOOK`.
  - GitHub repository variable for `update-trends.yml` (runs `invalidate-trends-cache`): `WEBAPP_URLS`. Use a variable rather than a secret so public URLs are not masked in logs, and map it in the workflow's `env:` block.
- Revalidation tag names are unchanged: `revalidateTag()` runs inside the target deployment, where `cacheTagForApp` already scopes cache entries.
- Operational cost: a second deploy hook and URL to maintain, plus a daily build of a second Vercel project.

## Known gaps

- Global counts on the home page (`MoreProjectsSection`) come from `getProjectsStats()`, which does not accept `excludedTagCodes` yet. The No AI home page therefore shows the full catalog total while `/projects` lists fewer projects.
- Archived ranking entries with `slug: null` (projects removed from the catalog) cannot be resolved against the DB and are skipped.
- Clicking a hidden tag's chip on a project page goes to `/projects?tags=ai`, which renders an empty list under "All Projects" because `findTags()` filters out hidden tags. Fixing this requires detail-page chips to link to `?tags=ai&ai=1`.
- `findTagsWithProjects()` in the façade has no `showExcludedTags` opt-out yet (no caller needs it). `findTagWithProjects()` does: `/api/tags/[slug]` passes it for hidden tags so hover cards on project pages still resolve instead of 404ing.

## Future: a "No AI" mode inside the main app

If this later becomes a user preference (cookie or account setting) in the main app:

- Filtering already lives in `excludedTagCodes` and the `apps/web/src/app/db.ts` façade; only the source of `excludedTagCodes` would change.
- `/projects?ai=1|0` already provides the per-request toggle.
- Remaining work would be the preference UI, keying caches by preference instead of deployment, and deciding how shared static JSON and OG images behave.
