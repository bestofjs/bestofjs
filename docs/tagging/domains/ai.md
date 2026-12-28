# AI projects

This document defines specialized tags for categorizing AI projects in the Best of JS catalog. These tags work in combination with the general `ai` tag and other existing tags to provide precise categorization.

Apply the global [tagging conventions](../conventions.md) alongside these domain-specific rules.

## The base `ai` tag

**Description:** Projects that build, run, extend, or rely on AI systems: LLM integrations, agents, model tooling, protocols or extensions for AI assistants, and agent-first tools whose core workflow depends on an AI agent.

**When to use:**

- Project ships with AI/LLM integrations out of the box
- Has native AI capabilities or built-in AI features
- Provides AI-specific APIs, SDKs, or tools
- Extends AI systems, even without calling a model itself: MCP servers and clients, agent skills
- Agent-first tools whose primary workflow depends on an AI agent, even when users bring their own agent such as Claude Code or Codex and the tool ships no model or LLM SDK

`ai` is the tag the `noai` deployment excludes. Specialized AI tags (`ai-agent-framework`, `ai-assistant`, `ai-builder`, `ai-coding-agent`, `ai-context`, `ai-methodology`, `ai-orchestrator`, `mcp`, `skills`) have `ai` as their parent, so their projects inherit `ai` without carrying it directly. A new specialized AI tag needs the same parent.

**When not to use:**

- Generic infrastructure that can be used for AI but has no AI features, such as workflow engines, databases, or web frameworks
- Projects where AI is only a documented use case, not a built-in feature
- Standalone libraries or developer tools that work for humans on their own, even if AI agents use them, their README says "for agents", or they ship an optional companion skill

**Examples to tag with `ai`:**

- n8n: Has native AI capabilities with built-in OpenAI and Anthropic nodes
- Vercel AI SDK: Ships with AI/LLM integrations
- TensorFlow.js: Provides ML model training and inference
- Onlook: AI-first visual code editor built around Claude Code and Codex agent workflows
- HyperFrames: Agent-driven AI video editor whose primary workflow relies on coding agents
- agent-browser: Browser automation CLI built specifically for AI agents

**Examples to leave without `ai`:**

- Workflow DevKit: Generic workflow orchestration where AI is only a use case
- Express.js: Web framework, even though you can build AI apps with it
- Remotion: Standalone React video framework that works without AI, even though agents often generate Remotion code
- Playwright and Turborepo: Standalone developer tools that work on their own for humans, regardless of "for agents" positioning

**The rule:** Use the standalone test. Ask whether the project still makes sense as its primary product without an LLM or AI agent. If it ships AI integrations or features, extends AI systems, or depends on an AI agent for its core workflow, add the `ai` tag. If it is a standalone library or generic infrastructure that works on its own for humans, leave out the `ai` tag.

---

## Specialized AI tags

These tags refine and categorize projects beyond the general `ai` tag.

### Choosing an agent tag

Start with one question: **do you build an agent with it, or run it as a finished product?**

- **Build.** A library you `import` in your code, or a low-code builder where you assemble the agent yourself, gets `ai-agent-framework`.
- **Run.** A standalone app, CLI, extension, or service you install and use without writing agent code gets one of the product tags below.

| Tag | Label | Build or run? | What it does | Typical examples |
| --- | --- | --- | --- | --- |
| `ai-agent-framework` | AI Agent Frameworks | **Build** (`import`, or low-code) | Gives you the parts to create your own agent | Vercel AI SDK, Mastra, LangChain.js, Flowise |
| `ai-coding-agent` | AI Coding Agents | **Run** | Is the agent, working in your repo | OpenCode, Pi, Gemini CLI, Cline |
| `ai-assistant` | Personal AI Agents | **Run** | Is the agent, doing general tasks | OpenClaw, NanoClaw, Pots |
| `ai-orchestrator` | Agent Orchestrators | **Run** | Runs or manages existing agents instead of acting as the agent | T3 Code, AionUi, Claudexor |
| `ai-context` | AI Context & Memory | **Run**, alongside an agent | Supplies knowledge to an agent instead of acting as the agent | Claude-Mem, Context7, Repomix |

Ask these questions in order and stop at the first yes:

1. Do you write or assemble your own agent with it? Use `ai-agent-framework`.
2. Is its main job to give agents memory, documentation, or codebase context? Use `ai-context`.
3. Would it do nothing useful without existing agents such as Claude Code, Codex, or OpenCode, because its job is to run or manage them? Use `ai-orchestrator`.
4. Does it run its own agent loop, mainly to work on code in a repo? Use `ai-coding-agent`.
5. Does it run its own agent loop for general tasks? Use `ai-assistant`.
6. None of these? Use `ai` plus the tags describing what it does. See [AI projects without an agent tag](#ai-projects-without-an-agent-tag).

**Common traps:**

- **The packaging does not decide.** Flowise and Botpress are apps you install, but you build agents with them, so they are frameworks. Cline also ships an SDK, but it is primarily a finished coding agent.
- **The word "orchestration" does not decide.** Open Multi-Agent is an orchestration _library_ you import, so it is a framework. Claudexor is an orchestration _app_ you run, so it is an orchestrator.
- **The word "harness" does not decide.** Pi calls itself a coding harness and is a coding agent; Deepseek Harness is a general-purpose agent, so it is an assistant.

Use one agent tag by default. Add a second only when the project has two equally strong identities, such as an orchestrator that also ships its own general-purpose agent.

### `ai-methodology`

**Description:** Frameworks, patterns, and systematic approaches for AI-assisted development workflows. These are meta-tools that guide _how_ teams work with AI agents, rather than libraries to build AI features into applications.

**Key characteristics:**

- Prescriptive frameworks for organizing AI-assisted development
- Focus on development practices and team coordination
- Provide templates, patterns, and processes to follow
- Measure success by adoption of practices rather than stars alone

**Examples:**

- BMad-Method: Breakthrough Method for Agile AI Driven Development
- Task Master: AI-powered task-management system for Cursor, Lovable, and Windsurf

**Note:** This tag is excluded from rankings because methodologies have different success metrics than traditional libraries.

---

### `ai-agent-framework`

**Description:** Libraries, SDKs, and low-code builders to create your own AI agents: tool use, multi-step reasoning, memory, workflows, and multi-agent orchestration in your code.

**Key characteristics:**

- You write or assemble the agent; the project provides the building blocks
- Usually an npm package you `import`, sometimes a visual builder
- Multi-step reasoning, tool calling, memory, and state management
- Workflow and chain composition, RAG (Retrieval Augmented Generation), observability

**Examples (libraries you import):**

- Vercel AI SDK: AI toolkit for TypeScript with multi-step workflows and tool integration
- Mastra: TypeScript AI agent framework with assistants, RAG, and observability
- LangChain.js: Building applications with LLMs through composability
- LlamaIndexTS: Data framework for LLM applications with server-side focus
- VoltAgent: TypeScript AI agent framework with built-in LLM observability
- Open Multi-Agent: TypeScript framework where a coordinator plans and runs a task graph
- TanStack AI, Flue, FastAgent, eve, TypedAI

**Examples (low-code builders):**

- Flowise: Drag-and-drop UI to build LLM flows
- Botpress: Platform to create, manage, and extend chatbots

**What is not `ai-agent-framework`:**

- Finished agents you run (OpenCode, OpenClaw): use `ai-coding-agent` or `ai-assistant`
- Apps that manage existing agents (T3 Code, Claudexor): use `ai-orchestrator`
- Pure API clients and wrappers (OpenAI Node API, MCP-SDK, HuggingFace.js): use `ai` + `sdk`
- Generative UI libraries (Tambo): use `ai` + `component`

---

### `ai-assistant`

**Description:** Ready-to-run AI agents that handle general tasks for their user, often always-on, self-hosted, and reachable from chat apps. They run their own agent loop and are not limited to coding.

**Key characteristics:**

- Standalone product that you install, connect to a model, and give tasks
- Runs its own agent loop rather than delegating everything to another agent
- General-purpose: messages, files, routines, web tasks
- Often reachable from Slack, Discord, Telegram, or other chat apps

**Examples:**

- OpenClaw: Open agent platform that runs on your machine and works from your chat apps
- NanoClaw: Lightweight self-hosted assistant that runs agents in isolated containers
- Pots: Personal agent running on your computer, inside Slack, Discord, and Telegram
- Rakazo: Self-hosted AI teammates with memory, routines, and sandboxed computers
- OpenMausBot: Bot with a virtual machine it can use
- OpenWork: Desktop and self-hosted workspace for running AI agents on local files
- Deepseek Harness: Agent with web and desktop UIs, built around plugins

**What is not `ai-assistant`:**

- Agents focused on editing a codebase (OpenCode, Pi): use `ai-coding-agent`
- Apps that only drive other agents (AionUi, Paperclip): use `ai-orchestrator`
- Chat interfaces without an agent loop: use `ai` + `chat`
- AI-powered end-user apps such as Knovum, a knowledge workspace: use `ai` alone

---

### `ai-orchestrator`

**Description:** Apps and control planes that run, coordinate, or review existing agents such as Claude Code, Codex, or OpenCode, rather than being an agent themselves.

**Key characteristics:**

- A standalone app, not a library
- Depends on agents that exist without it
- Parallel sessions, task planning, worktrees, cross-agent review, quota or budget management

**Examples:**

- T3 Code: Control plane for Claude Code, Codex, and other coding agents
- AionUi: Desktop and web app orchestrating Claude Code, Codex, OpenCode, and other CLI agents
- Claudexor: Control plane with quota-aware rotation and cross-model review
- Paperclip: App to manage agents at work
- LoopTroop: Local coding orchestration using isolated OpenCode worktrees
- ordewell: Turns one goal into an ordered plan of tasks, each with its own runner and model
- Orkas: Commands a team of agents from one desktop chat

**Boundary tests:**

- _vs `ai-assistant` and `ai-coding-agent`_: Remove Claude Code, Codex, and OpenCode from the machine. If the tool can no longer do anything, it is an orchestrator. If it still has its own agent loop, it is an agent.
- _vs `ai-agent-framework`_: If you launch it as an app, use `ai-orchestrator`. If you import it to code your own multi-agent system, use `ai-agent-framework`.

---

### `ai-context`

**Description:** Tools that supply AI agents with knowledge: persistent memory, up-to-date documentation, or codebase context.

**Key characteristics:**

- Works alongside an agent you already use, as a plugin, CLI, or MCP server
- Its output is information for the agent to read, not actions performed for it

**Examples:**

- Claude-Mem: Persistent memory across sessions for coding agents
- Context7: Up-to-date library documentation, delivered as an MCP server (also `mcp`)
- CodeGraph: Local pre-indexed code knowledge graph for coding agents
- Understand Anything: Turns a codebase or docs into a knowledge graph
- Repomix: Packs a repository into a single AI-friendly file

**Boundary tests:**

- _vs `mcp`_: `mcp` says how it connects, `ai-context` says what it provides. An MCP server that supplies knowledge carries both (Context7). One that supplies tools or actions carries only `mcp` (Playwright MCP, Chrome DevTools MCP).
- _vs `scraping`_: General web extraction (Firecrawl) is `ai` + `scraping`, even when its output feeds an LLM.
- _vs `ai-agent-framework`_: A framework with a memory module (Mastra) remains a framework.

---

### `ai-builder`

**Description:** Tools that generate complete, running applications from prompts or descriptions, handling the full development lifecycle including code generation, dependencies, runtime, and often deployment.

**Key characteristics:**

- Generate full applications from natural language descriptions
- Handle dependencies and project setup automatically
- Provide runtime and preview environments
- Often include deployment capabilities
- Go beyond code snippets to complete, executable apps

**Examples:**

- bolt.new: Prompt, run, edit, and deploy full-stack web applications
- Dyad: Free, local, open-source AI app builder
- Quests: Open-source app builder
- draw-a-ui: Draw a mockup and generate HTML for it

**What is not `ai-builder`:**

- IDEs with AI assistance such as Void. These help you write code rather than generate complete apps.
- Code completion tools. These assist rather than generate full apps.
- Agent frameworks such as Mastra and Flowise. You build agents with them; they do not generate apps. Use `ai-agent-framework`.
- Coding agents such as Cline, OpenCode, and Gemini CLI. These edit existing repos rather than generate greenfield apps. Use `ai-coding-agent`.

---

### `ai-coding-agent`

**Description:** End-user AI agent products that operate inside an existing codebase or developer environment to perform multi-step coding work: editing files, running shell/build/test commands, fixing bugs, and refactoring. Delivered as CLI, TUI, IDE extension, or SDK.

**Key characteristics:**

- Operates inside an existing repo or developer environment, not greenfield app generation
- Multi-step agentic loops with tool use for file edits, shell commands, builds, and tests
- Session and context management, compaction, and task state
- Consumes LLM provider APIs and does not train or run models directly, so it does not carry `ml`
- Identity is "agent", not "editor", even when shipped as an IDE extension

**Examples:**

- Tura: Local, open-source coding agent (CLI/TUI/GUI) for existing repos with macro `command_run`, backward reasoning, and a runtime context manager
- Pi: Minimal terminal coding agent extended via TypeScript extensions, skills, and packages
- Cline: Autonomous coding agent as an SDK, IDE extension, or CLI assistant
- OpenCode: Open-source coding agent
- Gemini CLI: Open-source AI agent that brings Gemini into the terminal
- Aider, Continue, Codex CLI, Goose, OpenHands, Roo Code, Crush, Sweep, and PR-Agent: canonical coding agents in the ecosystem

**What is not `ai-coding-agent`:**

- `ai-builder`: Takes a greenfield prompt and produces a complete runnable app with dependencies, runtime, preview, and deploy. The output is a _new app_, not changes to existing code.
- `ai-agent-framework`: Libraries and builders to _create_ agents, such as Mastra. A coding agent is a finished product, even when it also exposes an SDK.
- `ai-orchestrator`: Apps that _run or review_ existing agents, such as Claudexor or T3 Code. A coding agent is the thing being orchestrated, not the orchestrator.
- `ai-assistant`: Agents for general tasks rather than work in a repo, such as OpenClaw.
- `ide`: AI-augmented editors such as Void, Cursor, and Zed. If the product is primarily an editor, tag `ide`; if primarily an agent delivered as a CLI, extension, or SDK, tag `ai-coding-agent`.
- `ml`: Coding agents call LLM APIs; they do not train or infer models themselves.

**Boundary tests:**

- _vs `ai-builder`_: If it primarily generates a complete new app from a prompt, use `ai-builder`. If it primarily edits or repairs an existing repo with agentic loops, use `ai-coding-agent`.
- _vs `ide`_: If the product is primarily an editor, use `ide`. If it is primarily an agent that plugs into your existing editor or runs standalone, use `ai-coding-agent`.
- _vs `ai-assistant`_: If its main workspace is a code repository, use `ai-coding-agent`. If it works on the user's messages, files, and everyday tasks, use `ai-assistant`.
- _vs `ai-agent-framework` and `ai-orchestrator`_: See [Choosing an agent tag](#choosing-an-agent-tag).

---

### AI projects without an agent tag

Many AI projects are not agents, frameworks, orchestrators, or context tools. Combine `ai` with the tags describing what they do instead of forcing a specialized tag:

- Firecrawl: `ai` + `scraping`
- Page Agent: `ai` + `automation`. It controls web interfaces; "agent" in the name is not enough.
- n8n: `ai` + `workflow`. It is a general workflow automation tool with AI nodes.
- Tambo: `ai` + `react` + `component`. It is a generative UI SDK.
- Knovum: `ai`, plus its platform tags. It is an end-user knowledge workspace, not context for agents.

---

## Understanding the `ml` (machine learning) tag

The `ml` tag predates the LLM/AI boom and has a **specific, technical meaning** that distinguishes it from the general `ai` tag.

### When to use `ml`

Apply the `ml` tag to projects that work directly with **machine learning models** at a fundamental level:

- **Training models.** Projects that help train ML models.
- **Running model inference.** Libraries that execute models locally in the browser or Node.js.
- **Model deployment.** Tools for deploying and serving models.
- **Traditional ML/NLP.** Statistical algorithms and pre-LLM natural language processing.
- **Computer vision.** Image recognition, face detection, and OCR models.

**Examples with `ml`:**

- TensorFlow.js: Training and deploying ML models in JavaScript
- Transformers.js: Running Hugging Face models in the browser
- node-llama-cpp: Running LLMs locally with llama.cpp bindings
- natural: Traditional statistical NLP algorithms
- face-api.js: Face detection and recognition models
- Tesseract.js: OCR model inference

### When not to use `ml`

Projects that **consume AI services via APIs** without touching models directly should use `ai` and not `ml`:

- API clients and SDKs (OpenAI Node API, Anthropic SDK)
- Agent frameworks that orchestrate API calls (Vercel AI SDK, Mastra, VoltAgent, LangChain.js)
- Chat interfaces that call LLM APIs
- Code generators that use AI services

**The key distinction:**

- `ml` works with **models themselves** (train, deploy, infer).
- `ai` without `ml` uses **AI services or APIs** without touching models.

---

## Tagging principles

### Avoid redundancy

Do not create tags that can be expressed by combining existing tags:

- Use `ai` + `automation` instead of creating `ai-automation`
- Use `ai` + `component` instead of creating `ai-components`
- Use `ai` + `chat` instead of creating `ai-chat`
- Use `ai` + `sdk` for AI SDKs and API clients, such as OpenAI Node API, MCP-SDK, and HuggingFace.js

### When to create new tags

Only create new AI sub-tags when:

1. The concept cannot be expressed by combining existing tags
2. The distinction helps developers find what they need
3. Multiple projects share this specific characteristic

---

## Related tags

These existing tags frequently combine with `ai`:

- `sdk`: API clients and SDKs for AI services
- `automation`: Browser automation tools
- `bot`: Chatbots and conversational AI
- `chat`: Chat and conversational interfaces
- `component`: UI components
- `lowcode`: Visual workflow builders
- `ml`: Traditional machine learning and NLP (models, training, inference)
- `scraping`: Web scraping tools

---

_Last updated: December 2026_
