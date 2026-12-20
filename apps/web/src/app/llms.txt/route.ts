import { isMainApp } from "@/config/apps";
import { MCP_URL } from "@/config/site";
export function GET() {
  if (!isMainApp) return new Response(null, { status: 404 });
  return new Response(
    `# Best of JS

> A human-curated catalog of JavaScript, TypeScript, and web-platform projects that tracks how fast each one gains GitHub stars: yesterday, the last 7 days, the last 30 days, and the last 12 months.

Best of JS helps developers and coding agents find the best tools for web development. Its distinctive data is star growth over time, not the star total. The GitHub API gives the current total for a repository in one call; it does not tell you how many stars the repository gained last week, or which form library grew fastest this month. Best of JS records a snapshot of every tracked project each day, so it can answer those questions directly.

## When to use

Use Best of JS when the question is about momentum, not size:

- Which projects are trending now: stars added yesterday, the last 7 days, or the last 30 days, across the whole catalog or inside one category.
- Which tool to pick for a web development job, for example a form library, a test runner, a bundler, or a state manager: open the matching tag and sort by recent growth to see what developers are adopting now, not what accumulated stars years ago.
- Whether a project is rising, stable, or fading: its project page reports stars added per period.
- Which projects grew most in a given past month: use the monthly rankings.
- Which alternatives to a known project are gaining ground: open its project page, then browse its tags sorted by growth.
- Which new projects are taking off before their star total makes them visible elsewhere.

For tool calls, connect to [Best of JS MCP](${MCP_URL}) using Streamable HTTP. It provides search_projects, get_project, list_tags, and get_monthly_ranking. [Client setup](https://bestofjs.org/about#mcp).

For page browsing, fetch Markdown using the URLs below. Both interfaces are public.

1. /tags.md lists the categories.
2. /projects.md?tags=react&sort=weekly lists the projects of one category, ranked by growth. The sort values for growth are daily, weekly, monthly, and yearly: stars gained over about 1, 7, 30, and 365 days before the latest daily snapshot. When a snapshot is missing, the daily value can be a two-day average and the monthly and yearly values can start from an older snapshot, so present the figures as approximate. Use sort=trending for a blended momentum score, sort=most-stars for the star total (the default), and sort=newest for recent additions to the catalog.
3. /projects/react.md gives one project: description, repository, tags, star total, and trends.
4. /rankings/monthly/<year>/<month>.md gives the projects that grew most in a given month, for example /rankings/monthly/2025/3.md. /rankings/monthly.md redirects to the latest available month.

Do not use Best of JS for:

- The current star total of a single repository. The GitHub API is the direct source.
- Projects outside the web ecosystem, or an exhaustive list of all packages. The catalog is curated, so a missing project is not a signal about its quality.
- Security audits, license checks, or vulnerability data. Check the upstream repository and advisories.
- API documentation or usage instructions. Follow the link to the upstream README.

Star growth indicates current developer interest, not quality, security, or suitability. Check upstream documentation before choosing a dependency.

## Pages

- [Home](https://bestofjs.org/index.md): Daily trends, newest projects, popular categories, catalog statistics, latest monthly ranking.
- [Projects](https://bestofjs.org/projects.md): Search and filter the catalog.
- [Tags](https://bestofjs.org/tags.md): Browse categories.
- [Monthly rankings](https://bestofjs.org/rankings/monthly.md): Historical star growth.
- [Featured projects](https://bestofjs.org/featured.md): Editorial selection.
- [Hall of Fame](https://bestofjs.org/hall-of-fame.md): People behind web projects.
- [About](https://bestofjs.org/about.md)
- [Privacy](https://bestofjs.org/privacy.md)
- [Sitemap](https://bestofjs.org/sitemap.xml)

## Markdown access

Append .md to a supported path, for example /projects/react.md. Use /index.md for the homepage. You can also send Accept: text/markdown to the HTML URL, including /. Query parameters are preserved, for example /projects.md?tags=react&sort=weekly&page=2. Follow pagination links in Markdown responses for later pages. Unsupported .md paths return a Markdown 404. Pages without a Markdown route stay HTML. Paths under /markdown are reserved for rewrites and are not public endpoints.

## Freshness and data

GitHub data is normally refreshed daily; monthly rankings are historical snapshots. Refreshes can be delayed. Live listings use the database. Historical monthly scores come from archived JSON. Use MCP for structured tool results or Markdown for page browsing.

Markdown is available on the main bestofjs.org deployment only. Project Markdown links to the upstream README; it does not include the README body.
`,
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
