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

`ai` is the tag the `noai` deployment excludes. Specialized AI tags (`ai-agents`, `ai-builder`, `ai-coding-agent`, `ai-methodology`, `mcp`, `skills`) have `ai` as their parent, so their projects inherit `ai` without carrying it directly. A new specialized AI tag needs the same parent.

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

These tags refine and categorize projects beyond the general `ai` tag:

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

### `ai-agents`

**Description:** Frameworks for building autonomous agents with reasoning, tool use, and orchestration capabilities beyond simple LLM API calls. Also covers **agent orchestration / control planes** — tools whose primary value is running, racing, reviewing, or managing multiple existing agents rather than building agent logic from scratch.

**Key Characteristics:**

- Multi-step reasoning and planning
- Tool/function orchestration
- Memory and state management
- Workflow and chain composition
- Observability and tracing
- RAG (Retrieval Augmented Generation) support
- Agent orchestration: best-of-N races, cross-family review/arbitration, credential/quota/budget management, typed audit/evidence

**Examples (build-agent frameworks):**

- **Mastra**: TypeScript AI agent framework with assistants, RAG, and observability
- **VoltAgent**: Open Source TypeScript AI Agent Framework with built-in LLM Observability
- **Vercel AI SDK**: AI Toolkit for TypeScript with agent orchestration, multi-step workflows, and tool integration
- **LangChain.js**: Building applications with LLMs through composability
- **LlamaIndexTS**: Data framework for LLM applications with server-side focus

**Examples (agent orchestration / control planes):**

- **Claudexor**: Local-first control plane that runs Codex CLI, Claude Code, Cursor CLI, and OpenCode behind one typed interface — best-of-N races, cross-family review, arbitration, credential/quota tracking, budget gates, typed audit
- **ralph-tui**: Terminal UI for orchestrating AI coding agent loops
- **paperclip**: Open-source app to manage agents at work
- **OpenClaw**: Open agent platform that runs on your machine

**What is NOT `ai-agents`:**

- Pure API clients (e.g., OpenAI Node API, MCP-SDK)
- HuggingFace.js (API wrapper without orchestration)
- Coding agents themselves (e.g., Tura, Pi, Cline, OpenCode, Gemini CLI) — these are end-user agent _products_, not frameworks to build or orchestrate agents. Use `ai-coding-agent` for those.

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
- Agent frameworks (these orchestrate AI logic, not build apps)
- Coding agents (e.g., Cline, OpenCode, Gemini CLI) — these edit existing repos, not generate greenfield apps. Use `ai-coding-agent` for those.

---

### `ai-coding-agent`

**Description:** End-user AI agent products that operate inside an existing codebase or developer environment to perform multi-step coding work: editing files, running shell/build/test commands, fixing bugs, refactoring, and agentic repo-level loops. Delivered as CLI, TUI, IDE extension, or SDK.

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
- `ai-agents` — frameworks to _build_ agents, or orchestrators that _run/race/review_ multiple agents (e.g., Claudexor). A coding agent is the thing being orchestrated, not the orchestrator.
- `ide` — AI-augmented editors (e.g., Void, Cursor, Zed). If the product is primarily an editor, tag `ide`; if primarily an agent delivered as CLI/extension/SDK, tag `ai-coding-agent`.
- `ml` — coding agents call LLM APIs; they don't train or infer models themselves.

**Boundary tests:**

- _vs `ai-builder`_: Does it primarily generate a complete new app from a prompt (→ `ai-builder`), or primarily edit/repair an existing repo with agentic loops (→ `ai-coding-agent`)?
- _vs `ide`_: Is the product primarily an editor (→ `ide`), or primarily an agent that plugs into your existing editor or runs standalone (→ `ai-coding-agent`)?
- _vs `ai-agents`_: Is it an end-user agent product (→ `ai-coding-agent`), or a framework to build agents / an orchestrator that manages multiple agents (→ `ai-agents`)?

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
