import assert from "node:assert/strict";
import { parseArgs } from "node:util";

const TOOL = "search_projects";
const VERSION = "2026-07-28";
const TIMEOUT_MS = 30_000;
const SEARCHES = [
  { tags: ["react", "component"], sort: "weekly", page: 1, limit: 5 },
  {
    query: "shadcn",
    tags: ["react", "component"],
    sort: "weekly",
    page: 1,
    limit: 5,
  },
];

function fetchBounded(url, init) {
  return fetch(url, {
    ...init,
    redirect: "error",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

function postMcp(origin, id, method, params = {}) {
  const headers = {
    Accept: "application/json, text/event-stream",
    "Content-Type": "application/json",
    "Mcp-Protocol-Version": VERSION,
    "Mcp-Method": method,
  };
  if (params.name) headers["Mcp-Name"] = params.name;
  return fetchBounded(new URL("/mcp", origin), {
    method: "POST",
    headers,
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method,
      params: {
        ...params,
        _meta: {
          "io.modelcontextprotocol/protocolVersion": VERSION,
          "io.modelcontextprotocol/clientInfo": {
            name: "bestofjs-mcp-verifier",
            version: "1.0.0",
          },
          "io.modelcontextprotocol/clientCapabilities": {},
        },
      },
    }),
  });
}

async function requestMcp(origin, id, method, params) {
  const response = await postMcp(origin, id, method, params);
  const mediaType = response.headers.get("content-type")?.split(";")[0];
  const body = await response.text();
  let message;
  if (mediaType === "application/json") message = JSON.parse(body);
  if (mediaType === "text/event-stream") {
    for (const event of body.split(/\r?\n\r?\n/)) {
      const data = event
        .split(/\r?\n/)
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).replace(/^ /, ""))
        .join("\n");
      if (!data) continue;
      const candidate = JSON.parse(data);
      if (candidate.id === id) {
        message = candidate;
        break;
      }
    }
  }
  const detail = message?.error?.message ?? mediaType ?? "no content type";
  assert.ok(
    response.ok,
    `${method} returned HTTP ${response.status} (${detail})`,
  );
  assert.equal(message?.jsonrpc, "2.0", `${method} did not return JSON-RPC`);
  assert.equal(message.id, id, `${method} returned the wrong request ID`);
  assert.ok(!message.error, `${method}: ${detail}`);
  return message.result;
}

async function readProjectsMarkdown(origin, args) {
  const url = new URL("/projects.md", origin);
  const { tags, ...filters } = args;
  for (const tag of tags) url.searchParams.append("tags", tag);
  for (const [key, value] of Object.entries(filters)) {
    url.searchParams.set(key, value);
  }
  const response = await fetchBounded(url);
  assert.equal(
    response.status,
    200,
    `${url.pathname} returned HTTP ${response.status}`,
  );
  assert.match(response.headers.get("content-type") ?? "", /^text\/markdown\b/);
  const body = await response.text();
  const summary = body.match(/^(\d+) projects\. Page (\d+)\. Sort: (\S+)\./m);
  assert.ok(summary, "Could not read the /projects.md catalog summary");
  const [, total, page, sort] = summary;
  assert.equal(
    Number(page),
    args.page,
    "Markdown page differs from the request",
  );
  assert.equal(sort, args.sort, "Markdown sort differs from the request");

  // Match the numbered list and its stars line, excluding navigation links.
  const rows = body.matchAll(
    /^\d+\. .*?\(\/projects\/([a-z0-9.-]+)\.md\) — [^\n]*\n {3}Stars: (\d+)([^\n]*)/gm,
  );
  const projects = Array.from(rows, ([, slug, stars, trends]) => {
    const weekly = trends.match(/\bweekly (-?\d+)\b/)?.[1];
    return {
      slug,
      stars: Number(stars),
      weekly: weekly ? Number(weekly) : null,
    };
  });
  assert.equal(
    projects.length,
    Math.min(
      args.limit,
      Math.max(0, Number(total) - (args.page - 1) * args.limit),
    ),
    "Could not read all catalog rows from /projects.md",
  );
  assert.ok(
    projects.length > 0,
    `${url.pathname}${url.search} has no results in this database`,
  );
  assert.ok(
    projects.some(({ weekly }) => weekly !== null),
    "The database needs weekly trend data",
  );
  return {
    path: `${url.pathname}${url.search}`,
    total: Number(total),
    projects,
  };
}

async function compareSearch(origin, args, id) {
  const expected = await readProjectsMarkdown(origin, args);
  const result = await requestMcp(origin, id, "tools/call", {
    name: TOOL,
    arguments: args,
  });
  assert.ok(!result?.isError, `${TOOL} failed: ${result?.content?.[0]?.text}`);
  const data = result?.structuredContent;
  assert.ok(
    Array.isArray(data?.projects),
    `${TOOL} is missing structured projects`,
  );
  const projects = data.projects.map(({ slug, stars, trends }) => ({
    slug,
    stars,
    weekly: trends?.weekly,
  }));
  assert.deepEqual(
    projects,
    expected.projects,
    `Ranked results differ from ${expected.path}`,
  );
  assert.equal(data.total, expected.total, "Total differs from /projects.md");
  assert.equal(data.page, args.page);
  assert.equal(data.limit, args.limit);
  assert.equal(
    data.nextPage,
    args.page * args.limit < expected.total ? args.page + 1 : null,
  );
  console.log(
    `PASS ${expected.path} → ${projects.map(({ slug }) => slug).join(", ")}`,
  );
  return projects.map(({ slug }) => slug);
}

async function verifyNoAi(origin) {
  const page = await fetchBounded(new URL("/projects.md", origin));
  await page.body?.cancel();
  assert.equal(page.status, 404, "Expected a No AI app with Markdown disabled");
  const endpoint = await postMcp(origin, 1, "tools/list");
  await endpoint.body?.cancel();
  assert.equal(
    endpoint.status,
    404,
    "No AI must reject MCP tool discovery with HTTP 404",
  );
  console.log("PASS No AI returns HTTP 404 for /projects.md and POST /mcp");
}

async function main() {
  const { values } = parseArgs({
    options: {
      url: { type: "string", default: "http://localhost:3000" },
      "noai-url": { type: "string" },
      help: { type: "boolean" },
    },
  });
  if (values.help) {
    console.log(
      "Usage: node apps/web/scripts/verify-mcp-search.mjs [--url MAIN_ORIGIN] [--noai-url NOAI_ORIGIN]",
    );
    console.log(
      "Start the Next.js app with a populated catalog and weekly trends first.",
    );
    return;
  }

  const listed = await requestMcp(values.url, 1, "tools/list");
  const tool = listed?.tools?.find(({ name }) => name === TOOL);
  assert.ok(tool, `tools/list did not advertise ${TOOL}`);
  assert.equal(
    tool.annotations?.readOnlyHint,
    true,
    `${TOOL} lacks readOnlyHint`,
  );
  assert.equal(tool.inputSchema?.properties?.tags?.type, "array");
  console.log(`PASS tools/list advertises read-only ${TOOL}`);

  const first = await compareSearch(values.url, SEARCHES[0], 2);
  const second = await compareSearch(values.url, SEARCHES[1], 3);
  assert.notDeepEqual(
    first,
    second,
    "Two different searches returned the same slugs",
  );
  if (values["noai-url"]) await verifyNoAi(values["noai-url"]);
  else console.log("SKIP No AI check. Supply --noai-url to run it.");
}

try {
  await main();
} catch (error) {
  console.error("FAIL", error.message);
  if (error.cause) console.error(error.cause.message);
  process.exitCode = 1;
}
