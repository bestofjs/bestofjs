# AI projects

This document defines specialized tags for categorizing AI-related projects in the Best of JS catalog. These tags work in combination with the general `ai` tag and other existing tags to provide precise categorization.

Apply the global [tagging conventions](../conventions.md) alongside these
domain-specific rules.

## The Base `ai` Tag

**Description:** Projects that build, run, extend, or rely on AI systems: LLM integrations, agents, model tooling, protocols or extensions for AI assistants, and agent-first tools whose core workflow depends on an AI agent.

**When to Use:**

- Project ships with AI/LLM integrations out of the box
- Has native AI capabilities or built-in AI features
- Provides AI-specific APIs, SDKs, or tools
- Extends AI systems, even without calling a model itself: MCP servers and clients, agent skills
- Agent-first tools whose primary workflow depends on an AI agent, even when users bring their own agent such as Claude Code or Codex and the tool ships no model or LLM SDK

`ai` is the tag the `noai` deployment excludes. Specialized AI tags (`ai-agent-framework`, `ai-assistant`, `ai-builder`, `ai-coding-agent`, `ai-context`, `ai-methodology`, `ai-orchestrator`, `mcp`, `skills`) have `ai` as their parent, so their projects inherit `ai` without carrying it directly. A new specialized AI tag needs the same parent.

**When NOT to Use:**

- Generic infrastructure that CAN be used for AI but has no AI features (e.g., workflow engines, databases, web frameworks)
- Projects where AI is just a documented use case, not a built-in feature
- Standalone libraries or developer tools that work for humans on their own, even if AI agents use them, their README says "for agents", or they ship an optional companion skill

**Examples:**

- ✅ **n8n**: Has native AI capabilities with built-in OpenAI, Anthropic nodes
- ✅ **Vercel AI SDK**: Ships with AI/LLM integrations
- ✅ **TensorFlow.js**: Provides ML model training and inference
- ✅ **Onlook**: AI-first visual code editor built around Claude Code / Codex agent workflows
- ✅ **HyperFrames**: Agent-driven AI video editor whose primary workflow relies on coding agents
- ✅ **agent-browser**: Browser automation CLI built specifically for AI agents
- ❌ **Workflow DevKit**: Generic workflow orchestration (AI is just a use case)
- ❌ **Express.js**: Web framework (even though you can build AI apps with it)
- ❌ **Remotion**: Standalone React video framework that works without AI, even though agents often generate Remotion code
- ❌ **Playwright** / **Turborepo**: Standalone developer tools that work on their own for humans, regardless of "for agents" positioning

**The Rule:** Use the standalone test. Ask whether the project still makes sense as its primary product without an LLM or AI agent. If it ships AI integrations or features, extends AI systems, or depends on an AI agent for its core workflow, add the `ai` tag. If it is a standalone library or generic infrastructure that works on its own for humans, leave out the `ai` tag.

---

## Specialized AI Tags

These tags refine and categorize projects beyond the general `ai` tag.

### Choosing an agent tag

Start with one question: **do you build an agent with it, or run it as a finished product?**

- **Build**: a library you `import` in your code, or a low-code builder where you assemble the agent yourself → `ai-agent-framework`.
- **Run**: a standalone app, CLI, extension, or service you install and use without writing agent code → one of the product tags below.

| Tag | Label | Build or run? | What it does | Typical examples |
| --- | --- | --- | --- | --- |
| `ai-agent-framework` | AI Agent Frameworks | **Build** (`import`, or low-code) | Gives you the parts to create your own agent | Vercel AI SDK, Mastra, LangChain.js, Flowise |
| `ai-coding-agent` | AI Coding Agents | **Run** | Is the agent, working in your repo | OpenCode, Pi, Gemini CLI, Cline |
| `ai-assistant` | Personal AI Agents | **Run** | Is the agent, doing general tasks | OpenClaw, NanoClaw, Pots |
| `ai-orchestrator` | Agent Orchestrators | **Run** | Is not the agent: runs or manages existing agents | T3 Code, AionUi, Claudexor |
| `ai-context` | AI Context & Memory | **Run**, alongside an agent | Is not the agent: supplies knowledge to it | Claude-Mem, Context7, Repomix |

Ask these questions in order and stop at the first yes:

1. Do you write or assemble your own agent with it? → `ai-agent-framework`
2. Is its main job to give agents memory, documentation, or codebase context? → `ai-context`
3. Would it do nothing useful without existing agents such as Claude Code, Codex, or OpenCode, because its job is to run or manage them? → `ai-orchestrator`
4. Does it run its own agent loop, mainly to work on code in a repo? → `ai-coding-agent`
5. Does it run its own agent loop for general tasks? → `ai-assistant`
6. None of these → `ai` plus the tags describing what it does. See [AI projects without an agent tag](#ai-projects-without-an-agent-tag).

**Common traps:**

- **The packaging does not decide.** Flowise and Botpress are apps you install, but you build agents with them, so they are frameworks. Cline also ships an SDK, but it is primarily a finished coding agent.
- **The word "orchestration" does not decide.** Open Multi-Agent is an orchestration _library_ you import, so it is a framework. Claudexor is an orchestration _app_ you run, so it is an orchestrator.
- **The word "harness" does not decide.** Pi calls itself a coding harness and is a coding agent; Deepseek Harness is a general-purpose agent, so it is an assistant.

Use one agent tag by default. Add a second only when the project has two equally strong identities, such as an orchestrator that also ships its own general-purpose agent.

### `ai-methodology`

**Description:** Frameworks, patterns, and systematic approaches for AI-assisted development workflows. These are meta-tools that guide _how_ teams work with AI agents, rather than libraries to build AI features into applications.

**Key Characteristics:**

- Prescriptive frameworks for organizing AI-assisted development
- Focus on development practices and team coordination
- Provide templates, patterns, and processes to follow
- Success measured by adoption of practices, not just stars

**Examples:**

- **BMad-Method**: Breakthrough Method for Agile AI Driven Development
- **Task Master**: AI-powered task-management system for Cursor, Lovable, Windsurf

**Note:** This tag is excluded from rankings as methodologies have different success metrics than traditional libraries.

---

### `ai-agent-framework`

**Description:** Libraries, SDKs, and low-code builders to create your own AI agents: tool use, multi-step reasoning, memory, workflows, and multi-agent orchestration in your code.

**Key Characteristics:**

- You write or assemble the agent; the project provides the building blocks
- Usually an npm package you `import`, sometimes a visual builder
- Multi-step reasoning, tool calling, memory, and state management
- Workflow and chain composition, RAG (Retrieval Augmented Generation), observability

**Examples (libraries you import):**

- **Vercel AI SDK**: AI toolkit for TypeScript with multi-step workflows and tool integration
- **Mastra**: TypeScript AI agent framework with assistants, RAG, and observability
- **LangChain.js**: Building applications with LLMs through composability
- **LlamaIndexTS**: Data framework for LLM applications with server-side focus
- **VoltAgent**: TypeScript AI agent framework with built-in LLM observability
- **Open Multi-Agent**: TypeScript framework where a coordinator plans and runs a task graph
- **TanStack AI**, **Flue**, **FastAgent**, **eve**, **TypedAI**

**Examples (low-code builders):**

- **Flowise**: Drag-and-drop UI to build LLM flows
- **Botpress**: Platform to create, manage, and extend chatbots

**What is NOT `ai-agent-framework`:**

- Finished agents you run (OpenCode, OpenClaw): use `ai-coding-agent` or `ai-assistant`
- Apps that manage existing agents (T3 Code, Claudexor): use `ai-orchestrator`
- Pure API clients and wrappers (OpenAI Node API, MCP-SDK, HuggingFace.js): use `ai` + `sdk`
- Generative UI libraries (Tambo): use `ai` + `component`

---

### `ai-assistant`

**Description:** Ready-to-run AI agents that handle general tasks for their user, often always-on, self-hosted, and reachable from chat apps. They run their own agent loop and are not limited to coding.

**Key Characteristics:**

- A standalone product: install it, connect a model, and give it tasks
- Runs its own agent loop rather than delegating everything to another agent
- General-purpose: messages, files, routines, web tasks
- Often reachable from Slack, Discord, Telegram, or other chat apps

**Examples:**

- **OpenClaw**: Open agent platform that runs on your machine and works from your chat apps
- **NanoClaw**: Lightweight self-hosted assistant that runs agents in isolated containers
- **Pots**: Personal agent running on your computer, inside Slack, Discord, and Telegram
- **Rakazo**: Self-hosted AI teammates with memory, routines, and sandboxed computers
- **OpenMausBot**: Bot with a virtual machine it can use
- **OpenWork**: Desktop and self-hosted workspace for running AI agents on local files
- **Deepseek Harness**: Agent with web and desktop UIs, built around plugins

**What is NOT `ai-assistant`:**

- Agents focused on editing a codebase (OpenCode, Pi): use `ai-coding-agent`
- Apps that only drive other agents (AionUi, Paperclip): use `ai-orchestrator`
- Chat interfaces without an agent loop: use `ai` + `chat`
- AI-powered end-user apps such as Knovum, a knowledge workspace: use `ai` alone

---

### `ai-orchestrator`

**Description:** Apps and control planes that run, coordinate, or review existing agents such as Claude Code, Codex, or OpenCode, rather than being an agent themselves.

**Key Characteristics:**

- A standalone app, not a library
- Depends on agents that exist without it
- Parallel sessions, task planning, worktrees, cross-agent review, quota or budget management

**Examples:**

- **T3 Code**: Control plane for Claude Code, Codex, and other coding agents
- **AionUi**: Desktop and web app orchestrating Claude Code, Codex, OpenCode, and other CLI agents
- **Claudexor**: Control plane with quota-aware rotation and cross-model review
- **Paperclip**: App to manage agents at work
- **LoopTroop**: Local coding orchestration using isolated OpenCode worktrees
- **ordewell**: Turns one goal into an ordered plan of tasks, each with its own runner and model
- **Orkas**: Commands a team of agents from one desktop chat

**Boundary tests:**

- _vs `ai-assistant` and `ai-coding-agent`_: Remove Claude Code, Codex, and OpenCode from the machine. If the tool can no longer do anything, it is an orchestrator. If it still has its own agent loop, it is an agent.
- _vs `ai-agent-framework`_: Do you launch it as an app (→ `ai-orchestrator`), or import it to code your own multi-agent system (→ `ai-agent-framework`)?

---

### `ai-context`

**Description:** Tools that supply AI agents with knowledge: persistent memory, up-to-date documentation, or codebase context.

**Key Characteristics:**

- Works alongside an agent you already use, as a plugin, CLI, or MCP server
- Its output is information for the agent to read, not actions performed for it

**Examples:**

- **Claude-Mem**: Persistent memory across sessions for coding agents
- **Context7**: Up-to-date library documentation, delivered as an MCP server (also `mcp`)
- **CodeGraph**: Local pre-indexed code knowledge graph for coding agents
- **Understand Anything**: Turns a codebase or docs into a knowledge graph
- **Repomix**: Packs a repository into a single AI-friendly file

**Boundary tests:**

- _vs `mcp`_: `mcp` says how it connects, `ai-context` says what it provides. An MCP server that supplies knowledge carries both (Context7). One that supplies tools or actions carries only `mcp` (Playwright MCP, Chrome DevTools MCP).
- _vs `scraping`_: General web extraction (Firecrawl) is `ai` + `scraping`, even when its output feeds an LLM.
- _vs `ai-agent-framework`_: A framework with a memory module (Mastra) remains a framework.

---

### `ai-builder`

**Description:** Tools that generate complete, running applications from prompts or descriptions, handling the full development lifecycle including code generation, dependencies, runtime, and often deployment.

**Key Characteristics:**

- Generate full applications from natural language descriptions
- Handle dependencies and project setup automatically
- Provide runtime/preview environments
- Often include deployment capabilities
- Go beyond code snippets to complete, executable apps

**Examples:**

- **bolt.new**: Prompt, run, edit, and deploy full-stack web applications
- **Dyad**: Free, local, open-source AI app builder
- **Quests**: The open-source app builder
- **draw-a-ui**: Draw a mockup and generate HTML for it

**What is NOT `ai-builder`:**

- IDEs with AI assistance (e.g., Void - these help you write code, not generate complete apps)
- Code completion tools (these assist, not generate full apps)
- Agent frameworks (Mastra, Flowise): you build agents with them, they do not generate apps. Use `ai-agent-framework`.
- Coding agents (e.g., Cline, OpenCode, Gemini CLI) — these edit existing repos, not generate greenfield apps. Use `ai-coding-agent` for those.

---

### `ai-coding-agent`

**Description:** End-user AI agent products that operate inside an existing codebase or developer environment to perform multi-step coding work: editing files, running shell/build/test commands, fixing bugs, and refactoring. Delivered as CLI, TUI, IDE extension, or SDK.

**Key Characteristics:**

- Operates inside an existing repo or developer environment (not greenfield app generation)
- Multi-step agentic loops with tool use (file edits, shell, build, test)
- Session/context management, compaction, task state
- Consumes LLM provider APIs (does not train or run models directly — so no `ml`)
- Identity is "agent," not "editor" — even when shipped as an IDE extension

**Examples:**

- **Tura**: Local, open-source coding agent (CLI/TUI/GUI) for existing repos; macro `command_run`, backward reasoning, runtime context manager
- **Pi**: Minimal terminal coding harness extended via TypeScript extensions, skills, and packages
- **Cline**: Autonomous coding agent as an SDK, IDE extension, or CLI assistant
- **OpenCode**: The open source coding agent
- **Gemini CLI**: Open-source AI agent that brings Gemini into the terminal
- **Aider**, **Continue**, **Codex CLI**, **Goose**, **OpenHands**, **Roo Code**, **Crush**, **Sweep**, **PR-Agent**: canonical coding agents in the ecosystem

**What is NOT `ai-coding-agent`:**

- `ai-builder` — greenfield prompt → complete runnable app (deps + runtime + preview + deploy). Output is a _new app_, not changes to existing code.
- `ai-agent-framework` — libraries and builders to _create_ agents (e.g., Mastra). A coding agent is a finished product, even when it also exposes an SDK.
- `ai-orchestrator` — apps that _run or review_ existing agents (e.g., Claudexor, T3 Code). A coding agent is the thing being orchestrated, not the orchestrator.
- `ai-assistant` — agents for general tasks rather than work in a repo (e.g., OpenClaw).
- `ide` — AI-augmented editors (e.g., Void, Cursor, Zed). If the product is primarily an editor, tag `ide`; if primarily an agent delivered as CLI/extension/SDK, tag `ai-coding-agent`.
- `ml` — coding agents call LLM APIs; they don't train or infer models themselves.

**Boundary tests:**

- _vs `ai-builder`_: Does it primarily generate a complete new app from a prompt (→ `ai-builder`), or primarily edit/repair an existing repo with agentic loops (→ `ai-coding-agent`)?
- _vs `ide`_: Is the product primarily an editor (→ `ide`), or primarily an agent that plugs into your existing editor or runs standalone (→ `ai-coding-agent`)?
- _vs `ai-assistant`_: Is its main workspace a code repository (→ `ai-coding-agent`), or the user's messages, files, and everyday tasks (→ `ai-assistant`)?
- _vs `ai-agent-framework` and `ai-orchestrator`_: See [Choosing an agent tag](#choosing-an-agent-tag).

---

### AI projects without an agent tag

Many AI projects are not agents, frameworks, orchestrators, or context tools. Combine `ai` with the tags describing what they do instead of forcing a specialized tag:

- **Firecrawl**: `ai` + `scraping`
- **Page Agent**: `ai` + `automation`. It controls web interfaces; "agent" in the name is not enough.
- **n8n**: `ai` + `workflow`. It is a general workflow automation tool with AI nodes.
- **Tambo**: `ai` + `react` + `component`. It is a generative UI SDK.
- **Knovum**: `ai`, plus its platform tags. It is an end-user knowledge workspace, not context for agents.

---

## Understanding the `ml` (Machine Learning) Tag

The `ml` tag predates the LLM/AI boom and has a **specific, technical meaning** that distinguishes it from the general `ai` tag.

### When to Use `ml`:

The `ml` tag should be applied to projects that work directly with **machine learning models** at a fundamental level:

- **Training models** - Projects that help train ML models
- **Running model inference** - Libraries that execute models locally (browser or Node.js)
- **Model deployment** - Tools for deploying and serving models
- **Traditional ML/NLP** - Statistical algorithms and pre-LLM natural language processing
- **Computer vision** - Image recognition, face detection, OCR models

**Examples with `ml`:**

- **TensorFlow.js**: Training and deploying ML models in JavaScript
- **Transformers.js**: Running Hugging Face models in the browser
- **node-llama-cpp**: Running LLMs locally with llama.cpp bindings
- **natural**: Traditional statistical NLP algorithms
- **face-api.js**: Face detection and recognition models
- **Tesseract.js**: OCR model inference

### When NOT to Use `ml`:

Projects that **consume AI services via APIs** without touching models directly should use `ai` but NOT `ml`:

- API clients and SDKs (OpenAI Node API, Anthropic SDK)
- Agent frameworks that orchestrate API calls (Vercel AI SDK, Mastra, VoltAgent, LangChain.js)
- Chat interfaces that call LLM APIs
- Code generators that use AI services

**The Key Distinction:**

- `ml` = Works with **models themselves** (train, deploy, infer)
- `ai` (without `ml`) = Uses **AI services/APIs** without touching models

---

## Tagging Principles

### Avoid Redundancy

Don't create tags that can be expressed by combining existing tags:

- ✅ Use `ai` + `automation` instead of creating `ai-automation`
- ✅ Use `ai` + `component` instead of creating `ai-components`
- ✅ Use `ai` + `chat` instead of creating `ai-chat`
- ✅ Use `ai` + `sdk` for AI SDKs and API clients (e.g., OpenAI Node API, MCP-SDK, HuggingFace.js)

### When to Create New Tags

Only create new AI sub-tags when:

1. The concept cannot be expressed by combining existing tags
2. The distinction helps developers find what they need
3. Multiple projects share this specific characteristic

---

## Related Tags

These existing tags frequently combine with `ai`:

- `sdk` - API clients and SDKs for AI services
- `automation` - Browser automation tools
- `bot` - Chatbots and conversational AI
- `chat` - Chat/conversational interfaces
- `component` - UI components
- `lowcode` - Visual workflow builders
- `ml` - Traditional machine learning/NLP (models, training, inference)
- `scraping` - Web scraping tools

---

_Last updated: December 2026_
