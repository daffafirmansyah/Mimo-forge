# MiMo Forge

> An open-source, reasoning-native AI workbench, **built specifically for Xiaomi MiMo V2.5**.

MiMo Forge is a polished workbench that exercises everything MiMo V2.5 was designed for: **streaming reasoning chains**, a **1M-token Pro context**, parallel **Flash · Pro · Omni** comparisons, and a curated **prompt library** of token-heavy templates. It is BYOK (bring-your-own-key), MIT-licensed, and talks directly to the OpenAI-compatible MiMo endpoint with no wrapper SDK.

> 🇨🇳 [中文版说明请见此处 / Chinese version below](#中文说明)

---

## ✨ Why this exists

The [Xiaomi MiMo 100T creator program](https://100t.xiaomimimo.com/) gives serious AI-driven creators credits in exchange for high-quality applications. Most "AI playgrounds" are generic OpenAI wrappers that happen to point at a different base URL. **MiMo Forge is the opposite**: every feature is designed around what MiMo specifically does well.

| MiMo V2.5 capability                          | How MiMo Forge exposes it                                        |
| --------------------------------------------- | ---------------------------------------------------------------- |
| `reasoning_content` deltas (Pro & Omni)       | Dedicated, collapsible **Reasoning Panel** streamed in real time |
| 1M-token Pro context window                   | **Long-document synthesis** prompt + repo-onboarding template    |
| Three-tier model family (Flash · Pro · Omni)  | **Model Arena** that pits all three on the same prompt           |
| Per-request `reasoning_tokens` usage details  | **Token Meter** that breaks out prompt / output / reasoning      |
| OpenAI-compatible at `api.xiaomimimo.com/v1`  | Typed `MimoClient`, SSE streaming, no third-party SDK            |

---

## 🚀 Live demo

> **`https://mimo-forge.netlify.app/`** *(live demo — bring your own MiMo API key)*

The demo is fully BYOK. Your key is stored only in your browser's `localStorage`; the server-side proxy never logs or persists it.

### Screenshots

| | |
|---|---|
| Landing — hero + model strip + features | Studio — streaming reasoning chain |
| Arena — Flash vs Pro vs Omni side-by-side | Prompt Library — modal with copy + open-in-studio |

*(Add screenshots in `/docs/screens/` after first deploy.)*

---

## 🧱 Stack

- **Next.js 14** (App Router) — SSR landing for SEO, RSC where possible
- **TypeScript** strict mode end-to-end
- **Tailwind CSS** with a custom MiMo accent palette
- **Lucide** icons
- **react-markdown** + **react-syntax-highlighter** for assistant rendering
- **No database** — everything lives in `localStorage`
- **Zero external SDKs** — direct `fetch` to `api.xiaomimimo.com/v1`

The entire workbench is roughly 1.6k lines of TypeScript across `app/`, `components/`, and `lib/`. Easy to fork, easy to audit.

---

## 🗂️ Repository layout

```
mimo-forge/
├── app/
│   ├── page.tsx              # Landing
│   ├── studio/               # Streaming reasoning chat
│   ├── arena/                # Parallel multi-model comparison
│   ├── prompts/              # Curated prompt library
│   ├── settings/             # BYOK config + connection test
│   └── api/
│       ├── chat/route.ts     # SSE proxy → api.xiaomimimo.com/v1/chat/completions
│       └── arena/route.ts    # Parallel fan-out to multiple models
├── components/               # Nav, Footer, ChatMessage, ReasoningPanel, TokenMeter, ...
├── lib/
│   ├── mimo.ts               # Typed MiMo client (chat + stream + SSE parser)
│   ├── models.ts             # MiMo V2.5 model registry
│   ├── prompts.ts            # Curated prompt library
│   └── storage.ts            # localStorage + usage accounting
└── ...
```

---

## ⚡ Quick start

### Prerequisites

- Node.js ≥ 18.17
- A Xiaomi MiMo API key (get one at [platform.xiaomimimo.com](https://platform.xiaomimimo.com/))

### Local dev

```bash
git clone https://github.com/daffafirmansyah/Mimo-forge.git
cd mimo-forge
npm install
npm run dev
# open http://localhost:3000, then paste your key in Settings
```

### Optional environment

```bash
cp .env.example .env.local
# XIAOMI_API_KEY=        # optional server-side fallback
# MIMO_BASE_URL=         # defaults to https://api.xiaomimimo.com/v1
```

> If a key is set in the UI it **always** wins over the env var. Production deployments can leave the env unset and let each visitor supply their own.

### Deploy to Netlify

```bash
npm i -g netlify-cli
netlify deploy --build
```

`netlify.toml` already wires up `@netlify/plugin-nextjs`. No server config needed — the chat proxy runs on Netlify Functions.

---

## 🛰️ How requests flow

```
┌────────────┐   x-mimo-key (BYOK)    ┌───────────────────┐   Bearer token     ┌───────────────────────────┐
│  Browser   │ ─────────────────────▶ │ Next.js API route │ ─────────────────▶ │ api.xiaomimimo.com/v1     │
│  (Studio)  │ ◀───── SSE stream ──── │ /api/chat (Node)  │ ◀──── SSE ──────── │ chat/completions          │
└────────────┘                        └───────────────────┘                    └───────────────────────────┘
       ▲                                       │
       │              never logged,            │
       │              never persisted          │
       └───────────────────────────────────────┘
```

- The browser holds the key in `localStorage` under the `mimo-forge:` namespace.
- The proxy reads it from the `x-mimo-key` header and forwards it as a `Bearer` token.
- The upstream SSE body is piped back **unchanged**, so the client parses `reasoning_content` deltas directly.
- Both `Studio` and `Arena` correctly handle `AbortController` so in-flight streams can be cancelled.

---

## 🧪 Curated prompt library

The library in `lib/prompts.ts` ships eight templates tuned for MiMo V2.5:

| ID                  | Title                          | Best model       | Why it's MiMo-native                            |
| ------------------- | ------------------------------ | ---------------- | ---------------------------------------------- |
| `code-review`       | Rigorous Code Review           | `mimo-v2-pro`    | Multi-pass reasoning shines with `Pro`         |
| `spec-to-code`      | Spec → Production Code         | `mimo-v2-pro`    | Long context for spec + impl + tests           |
| `repo-onboarding`   | Repository Onboarding Brief    | `mimo-v2-pro`    | Drop a 200k-token codebase into a single prompt |
| `long-doc-synthesis`| Long-Document Synthesis        | `mimo-v2-pro`    | Exercises the 1M-token window directly         |
| `agent-planner`     | Agentic Task Planner           | `mimo-v2-pro`    | Structured JSON output from reasoning model     |
| `diff-explainer`    | Diff Explainer                 | `mimo-v2-flash`  | Fast, low-latency for PR workflows              |
| `screenshot-bug`    | Screenshot → Bug Report        | `mimo-v2-omni`   | Showcases Omni's multimodal vision              |
| `tech-essay`        | Long-form Technical Essay      | `mimo-v2-pro`    | Long output + reasoning                         |

Every template is a starting point you can iterate on inside the Studio.

---

## 🔐 Security & privacy

- **No telemetry.** No analytics, no error reporters, no third-party scripts.
- **No persistent server state.** API routes are stateless; nothing is written to disk or a database.
- **Key isolation.** The MiMo API key is read from `localStorage` and forwarded only to `api.xiaomimimo.com` (or your configured `MIMO_BASE_URL`).
- **Cancellable streams.** Aborting in the UI also aborts the upstream fetch via the same `AbortController`.

---

## 🛣️ Roadmap

- [ ] Conversation persistence + export (Markdown / JSON)
- [ ] Omni multimodal input (image paste / drag-drop)
- [ ] TTS playback using `mimo-v2.5-tts`
- [ ] Tool / function calling support
- [ ] Side-by-side diff view in Arena results
- [ ] i18n: full Simplified Chinese UI

PRs welcome.

---

## 🪪 License

MIT © MiMo Forge Contributors. Not affiliated with Xiaomi.

---

<a id="中文说明"></a>

## 中文说明

> **MiMo Forge** —— 一款开源的、原生支持推理链的 AI 工作台，**专为 Xiaomi MiMo V2.5 打造**。

MiMo Forge 不是又一个换了 Base URL 的 ChatGPT 套壳。它的每一个功能，都围绕 MiMo V2.5 的独特能力设计：**实时流式渲染推理链 (`reasoning_content`)**、Pro 的 **100 万 token 上下文窗口**、**Flash · Pro · Omni 三档模型并行对战**、以及一套针对长上下文与推理精心调优的 **提示词库**。

完全 BYOK（自带 API Key）、MIT 协议开源、直接对接 `api.xiaomimimo.com/v1`，无任何中间 SDK。

### 核心功能

- **Studio（推理工作室）** —— 与 MiMo Pro / Omni 对话，实时流式展示推理链与最终答案，并将两者分开渲染。
- **Arena（模型竞技场）** —— 同一提示词并行投喂 Flash / Pro / Omni，对比答案质量、延迟、token 用量。
- **Prompts（提示词库）** —— 8 套针对 MiMo 调优的高质量模板，覆盖代码评审、长文档综合、Agent 规划等场景。
- **Token Meter（用量仪表）** —— 实时区分 prompt / completion / reasoning token，让你清楚地看到每一次推理花了多少。
- **Settings（连接配置）** —— API Key 仅存在浏览器 `localStorage`，服务端代理不记录、不持久化。

### 为什么这个项目契合 MiMo 100T 创造者激励计划

- **AI-native**：没有 MiMo 就跑不起来，会切实消耗大量 token。
- **MiMo-first**：直接展示 Pro 的推理链与 Omni 的多模态能力，不是通用套壳。
- **完全开源 + Live Demo**：可审计、可试用，是结结实实的"证明材料"。
- **打磨过的 UI/UX**：传递工艺感与认真的态度。
- **token 高消耗**：1M context + reasoning_tokens 设计，本身就是 MiMo 算力的良好载体。

### 快速开始

```bash
git clone https://github.com/daffafirmansyah/Mimo-forge.git
cd mimo-forge
npm install
npm run dev
# 打开 http://localhost:3000，到 Settings 粘贴你的 MiMo API Key
```

### 相关链接

- Xiaomi MiMo 主页：<https://mimo.xiaomi.com/>
- MiMo 开放平台：<https://platform.xiaomimimo.com/>
- MiMo API 文档：<https://platform.xiaomimimo.com/docs/api/chat/openai-api>
- 100T 创造者激励计划：<https://100t.xiaomimimo.com/>

---

### Acknowledgements

Built with reverence for the MiMo team's work on reasoning-native open models. This project is a love letter to the V2.5 series — and a working demonstration of what's possible when a workbench is designed for a model, not adapted to it.
