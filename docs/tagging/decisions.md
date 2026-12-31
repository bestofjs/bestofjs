# Tagging decisions

Record non-obvious accepted and rejected taxonomy decisions here. Routine facet
assignments belong in the generated catalog rather than this log.

## `ai` is a capability

**Accepted:** Assign `ai` the `capability` facet.

`ai` describes functionality a project provides rather than its implementation
ecosystem or delivery category. It remains the stable exclusion anchor for the
`noai` deployment described in [the No AI edition](../features/noai-app.md).
Changing its meaning would alter which projects that deployment shows.

## `ai` covers the AI ecosystem

**Accepted:** Widen `ai` from "built-in AI/LLM integrations" to projects that
build, run, or extend AI systems, including protocols and extensions for AI
assistants.

The `noai` deployment should hide the whole AI ecosystem, not only projects
that call a model. MCP servers and agent skills extend AI systems without
shipping an LLM integration of their own, so the narrow definition let them
through. This is the deliberate change of meaning the previous entry warns
about.

Specialized AI tags reach the deployment through parent edges rather than a
longer list of excluded tags. The `noai` deployment keeps excluding `ai` only,
and every specialized AI tag has `ai` as its parent.

## `ai` includes agent-first tools

**Accepted:** Extend `ai` to tools whose core workflow depends on an AI agent,
even when users bring their own agent and the tool ships no model or LLM SDK.

The previous entry covers projects that build, run, or extend AI systems, which
left agent-driven tools ambiguous. The standalone test settles it. Does the
project still make sense as its primary product without an LLM or AI agent?
Onlook does not, so it carries `ai`, and the `noai` deployment hides it.
Remotion does, so it does not carry `ai`, even though agents often generate
Remotion code.

## `skills` is excluded from rankings

**Accepted:** Add `skills` to `TAGS_EXCLUDED_FROM_RANKINGS`.

Skill packs gain stars quickly enough to appear among the hottest projects every
day and crowd out other projects. The exclusion covers the home page, trends,
daily notifications, and Rising Stars. The projects remain in the catalog and
on their tag pages.

## Agent tags separate building from running

**Accepted:** Rename `ai-agents` to `ai-agent-framework` and add
`ai-assistant`, `ai-orchestrator`, and `ai-context`.

`ai-agents` mixed libraries developers import to build agents with standalone
products people run, which are not comparable in a ranking. The first cut is now
build or run; the product tags then follow what the product does. The selection
steps and examples are in [the AI domain guide](./domains/ai.md#choosing-an-agent-tag).

Rejected names:

- **`ai-harness`:** "harness" also describes coding agents such as Pi, and the
  candidate projects split into two groups, assistants and orchestrators.
- **`ai-framework`:** too broad, and overlaps with `ml`.
- **`ai-sdk`:** collides with `ai` + `sdk`, used for API clients.

## `mcp` is a category

**Accepted:** Move `mcp` from `ecosystem` to `category`, with `ai` as its
parent.

MCP servers, clients, and SDKs form a recognizable project family rather than a
platform projects are built for. As an ecosystem, `mcp` could not have a
capability parent. With the wider `ai` meaning, every MCP project belongs to
the AI ecosystem, including those that ship no AI features of their own, such
as `mcp-ui`.

## Categories describe project areas

**Accepted:** A category represents a coherent project area or
recognizable project family. Projects may carry multiple categories when they
have multiple meaningful identities.

Being broad enough to support comparison or a yearly ranking is a strong signal
for a top-level category. It is not a strict threshold. A niche can remain a
narrower category beneath a broader one.

`test`, `test-framework`, `chart`, and `fullstack` are categories under this
definition. `test` represents the broad Testing area, while
`test-framework` represents a narrower project family.

## Backend and full-stack frameworks are peer categories

**Accepted:** Rename `nodejs-framework` to `backend-framework` and keep it and
`fullstack` as peer categories. Runtime ecosystems such as `bun` and `deno`
compose with either category. [Issue #605](https://github.com/bestofjs/bestofjs/issues/605)

Backend frameworks structure server-side application logic, including HTTP
routes, RPC procedures, realtime messages, and background jobs. SocketCluster
belongs here under the broader scope established in
[#58](https://github.com/bestofjs/bestofjs/issues/58). Gun belongs with databases,
sync engines, and decentralized projects. srvx hosts standard Fetch handlers
and leaves application structure to the framework or the developer.
[srvx guide](https://srvx.h3.dev/guide)

Full-stack frameworks and starters cover the user-facing application and its
server-side logic. Meteor, Nuxt, and Vulcan fit `fullstack`. A client SDK or
generated admin UI alone is not enough for this category. tRPC and Remult
define server-side procedures or data rules. Wolkenkit structures server-side
logic around events. Amplication generates services and belongs outside both
framework categories. CMS membership, including Factor, is deferred.
[tRPC docs](https://trpc.io/docs) · [Remult docs](https://remult.dev/docs) ·
[Wolkenkit](https://github.com/thenativeweb/wolkenkit) ·
[Amplication](https://github.com/amplication/amplication)

Ship the public legacy link redirect and the bundle-size exclusion for both
tag codes before renaming the tag. The redirect starts when `backend-framework`
exists and preserves the other query parameters. Then rename the existing tag
in the admin app, apply the
[backend frameworks plan](./plans/0005-backend-frameworks.json), and regenerate
the catalog. Tagging plans look up tags by code and cannot rename them.

For Rising Stars 2026, match either `backend-framework` or `fullstack` and
keep `nodejs-framework` as the category key. Regenerate the 2026 data as part
of the rollout.
[Rising Stars build guide](../features/rising-stars.md)

## Categories may inherit from categories

**Accepted:** Allow `category -> category` parent relationships when the child
is a strict subset of the parent.

The earlier rule treated all categories as leaves and allowed them to inherit
only from capabilities or properties. That restriction conflated a tag's role
with its position in the hierarchy and prevented valid relationships such as
`test-framework -> test`. Categories may now form broad-to-narrow hierarchies;
the single-parent, strict-subset, and no-cycle rules still apply.

## `design-system` is a capability

**Accepted:** Assign `design-system` the `capability` facet.

For Best of JS, the tag means support for building or providing a design
system. Best of JS does not catalog design-system definitions as a standalone
project area, so the tag cuts across project categories such as component
libraries and build tools.

## Initial parent examples

These decisions establish the subset test used during proposal review. They do
not activate parent relationships in production.

- **Accept `nextjs -> react`:** Next.js is built on React, so membership in the
  Next.js ecosystem implies membership in the React ecosystem.
- **Accept `test-framework -> test`:** Every testing framework belongs to the
  broader Testing category.
- **Reject `redux -> react`:** Redux can be used independently of React, which
  is a concrete counterexample to subset inheritance.
- **Reject `automation -> test`:** Automation includes workflows unrelated to
  testing. Projects that automate deployment or business processes are
  counterexamples.
- **Reject `baas -> self-hosted`:** A backend-as-a-service may be hosted only by
  its provider, so the category does not always have the self-hosted
  property.

## Technical dependency is decided case by case

**Accepted:** "Built on top of" does not by itself justify a parent
relationship. Each such pair is discussed individually, weighing how the
community and the catalog treat the two tags and what users expect to find
under the parent.

- **Not now: `react-native -> react`.** React Native uses React, but it is
  widely seen as its own ecosystem, and the catalog agrees. Only 5 of 73 React
  Native projects carry `react`. Inheriting would add 68 mobile-only projects
  to React pages and rankings. Projects that support both carry both tags
  directly. Revisit if expectations change.
- **Proposed: `nextjs -> react`.** Next.js projects are React web projects, so
  they match what users expect under React.
