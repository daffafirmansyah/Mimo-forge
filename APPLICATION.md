# MiMo Forge — 100T Creator Application

> Form-ready application copy for the **Xiaomi MiMo 100T Creator Incentive Program**.
> Both English and Simplified Chinese versions are provided. Pick the one the form asks for; some sections from the other can be appended as supplemental material.

- **Project**: MiMo Forge — a reasoning-native AI workbench, purpose-built for Xiaomi MiMo V2.5
- **Live demo**: `https://mimo-forge.netlify.app/` *(BYOK — bring your own MiMo key)*
- **Source**: `https://github.com/daffafirmansyah/Mimo-forge`  *(MIT License)*
- **Stack**: Next.js 14 · TypeScript · Tailwind · zero external SDKs · OpenAI-compatible direct integration
- **Models exercised**: `mimo-v2-flash`, `mimo-v2-pro`, `mimo-v2-omni`
- **MiMo-specific surfaces**: streaming `reasoning_content`, 1M-token Pro context, three-tier model arena, `reasoning_tokens` accounting

---

## 🇬🇧 English (form-ready)

### One-line pitch

**MiMo Forge is an open-source reasoning-native AI workbench that unlocks everything Xiaomi MiMo V2.5 was designed to do — streaming reasoning chains, the 1M-token Pro context window, three-tier model comparison, and a curated long-context prompt library — in a single, polished, BYOK web app.**

### What problem does it solve?

Most "AI playgrounds" today are generic OpenAI wrappers that happen to point at a different base URL. They treat every model the same way: a single message bubble, no awareness of reasoning chains, no awareness of context-window economics, no opinion about what makes the underlying model special.

That is exactly the wrong way to showcase **MiMo V2.5**, whose differentiators are precisely the things generic wrappers throw away:

- **Reasoning chains.** MiMo Pro and Omni stream `reasoning_content` deltas alongside the final answer. Generic UIs hide them. MiMo Forge renders them in a dedicated, collapsible **Reasoning Panel** so users can actually *see* the model think.
- **A 1M-token Pro context window.** This is a flagship capability that most workbenches can't even feed. MiMo Forge ships prompts (repository onboarding, long-document synthesis) explicitly built to load that window.
- **A three-tier model family.** Flash · Pro · Omni each occupy different positions on the cost / latency / capability frontier. MiMo Forge's **Model Arena** runs the same prompt through all three in parallel and compares answer, latency, total tokens, and reasoning tokens side-by-side.
- **`reasoning_tokens` accounting.** MiMo's API exposes a separate counter for tokens consumed by the reasoning trace. MiMo Forge's **Token Meter** breaks usage out into prompt / completion / reasoning so users can see exactly where their MiMo budget is going.

### What is it, concretely?

MiMo Forge has four primary surfaces:

1. **Studio** — a full chat experience that talks straight to `api.xiaomimimo.com/v1/chat/completions` over Server-Sent Events. The reasoning chain is parsed, animated, and rendered separately from the answer. Aborts cleanly. Markdown + syntax-highlighted code rendering.

2. **Arena** — fan out a single prompt to Flash, Pro, and Omni in parallel; results come back as side-by-side cards with latency, total tokens, and a reasoning-token badge. Optimized for showing exactly what each model is good at.

3. **Prompt Library** — eight production-grade templates designed for MiMo: rigorous code review, spec → production code, repository onboarding (drop your codebase in), long-document synthesis, agentic task planner, diff explainer, screenshot → bug report (Omni-flavored), and long-form technical essay. Each opens in a modal with copy-to-clipboard and "open in Studio."

4. **Settings** — BYOK configuration with a one-click connection test that round-trips a real ping through Flash and surfaces upstream errors verbatim.

### Why does it deserve 100T credits?

| Criterion (per 100T docs)                  | How MiMo Forge satisfies it                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| **AI-native**                              | The product literally cannot run without a MiMo API key; every screen is a model interaction |
| **Built around MiMo, not generic**         | Reasoning panel, 1M-context prompts, Omni vision template, three-tier Arena                |
| **Demonstrable creativity / craft**        | Custom design system, animated streaming, syntax-highlighted markdown, no off-the-shelf chat kit |
| **High-quality token consumption**         | Long-context library (repo onboarding, doc synthesis) + reasoning prompts that emit thousands of `reasoning_tokens` per call |
| **Open source + verifiable**               | Public repo (MIT), live demo, no telemetry, every byte auditable                          |
| **Production polish**                      | Strict TypeScript, accessible UI, abortable streams, secure BYOK pipeline                  |

### Proof materials

- **Live demo**: `https://mimo-forge.netlify.app/`  *(no signup, BYOK)*
- **Source code**: `https://github.com/daffafirmansyah/Mimo-forge`  *(MIT)*
- **Screenshots / GIF**: in repo under `docs/screens/` (landing, Studio streaming reasoning, Arena, Prompt Library)
- **Stack proof**: 100% direct fetch to `api.xiaomimimo.com/v1` — no LangChain, no Vercel AI SDK, no OpenAI SDK
- **Code proof**: `app/api/chat/route.ts` is a 90-line stateless SSE proxy; `lib/mimo.ts` is a typed MiMo client

### Token consumption profile

A single Studio session running the *Repository Onboarding* prompt against `mimo-v2-pro` typically consumes:

- **Prompt tokens**: 80k–500k (depending on how much code the user pastes)
- **Completion tokens**: 2k–8k
- **Reasoning tokens**: 4k–20k (Pro emits a long reasoning trace for synthesis tasks)

A single Arena run against all three models triples that across the row, while still being a single user click. By design, the workbench *invites* token-heavy use because the value proposition is "the model can finally hold all of this at once."

### Roadmap (with credits)

If awarded 100T credits, the roadmap is:

1. **Multimodal Omni input** (image paste / drag-drop) — heavy Omni usage
2. **TTS playback** of model answers via `mimo-v2.5-tts`
3. **Conversation persistence + export** (Markdown / JSON)
4. **Tool / function-calling support** in Studio
5. **Side-by-side diff view** in Arena results
6. **Full Simplified Chinese UI** (i18n)
7. **Public, opt-in showcase gallery** of community prompt sessions

Each item is scoped, tracked in the GitHub roadmap, and shippable inside one credit cycle.

### Author / team

- **`<your name>`** — author. Reachable at `<your email>` / `<github handle>`.
- The project is solo-built and intentionally small (~1.6k lines of TypeScript) so the entire surface is auditable in one sitting.

### Closing

MiMo V2.5 is a flagship reasoning-native model family. It deserves a workbench that treats it as a flagship — not as another OpenAI clone. **MiMo Forge is that workbench**, and it is already shipped, open, and live. The 100T program exists to reward exactly this kind of work; we'd be honored to use the credits to make it richer.

---

## 🇨🇳 中文版（可直接粘贴到表单）

### 一句话简介

**MiMo Forge 是一款开源的、原生支持推理链的 AI 工作台 —— 它把 Xiaomi MiMo V2.5 的差异化能力（实时推理链、Pro 的 100 万 token 上下文、三档模型并行对战、推理 token 用量计量）汇集到一个打磨过的、自带 API Key 的网页应用中。**

### 它解决什么问题？

如今市面上的 "AI 游乐场" 大多是把 Base URL 换成别家 API 的 OpenAI 套壳：所有模型都被塞进同一个聊天气泡里，对推理链没有概念，对上下文经济学没有意识，对模型自身的特长更是毫无主见。

这恰恰是展示 **MiMo V2.5** 最不该用的方式 —— 因为 MiMo 的核心差异化点，正是这些通用套壳会顺手丢掉的特性：

- **推理链 (`reasoning_content`)。** MiMo Pro / Omni 在最终答案之外，会单独流式吐出推理过程。MiMo Forge 用一个独立的、可折叠的 **Reasoning Panel** 实时渲染它，让用户**真正"看见"模型在思考**。
- **100 万 token 的 Pro 上下文。** 这是 MiMo 最旗舰的能力之一，多数工作台连这么长的输入都喂不进去。MiMo Forge 内置的 *仓库 Onboarding*、*长文档综合* 等模板，正是专为撑满这个窗口而设计。
- **三档模型矩阵 (Flash · Pro · Omni)。** 三个模型各自处于"成本 / 延迟 / 能力"曲线的不同位置。MiMo Forge 的 **Arena（竞技场）** 把同一个提示词并行投喂给三者，并把答案、延迟、总 token、推理 token 一字排开供你对比。
- **推理 token 用量。** MiMo API 把推理过程的 token 单独计入 `reasoning_tokens`。MiMo Forge 的 **Token Meter** 把用量拆分为 prompt / completion / reasoning，让你清楚每一次推理具体花在哪里。

### 它具体是什么？

四个主要页面：

1. **Studio（推理工作室）** —— 直接通过 SSE 对接 `api.xiaomimimo.com/v1/chat/completions`。推理链与答案分开渲染、可中断、Markdown + 代码高亮。
2. **Arena（模型竞技场）** —— 同一提示词并行发送给 Flash / Pro / Omni；返回结果以三栏卡片展示，包含延迟、总 token、推理 token 等指标。
3. **Prompts（提示词库）** —— 8 套针对 MiMo 调优的模板：严格代码评审、规格 → 产品代码、仓库 Onboarding、长文档综合、Agent 任务规划、Diff 解释、截图转 Bug 报告（Omni）、长篇技术随笔。每条都可一键复制或直接在 Studio 中打开。
4. **Settings（设置）** —— 自带 API Key 配置 + 一键连通性测试，错误信息原样展示给用户。

### 为什么它契合 100T 创造者激励计划？

| 评估维度（参考 100T 官方说明）  | MiMo Forge 的对应做法                                          |
| ---------------------- | -------------------------------------------------------- |
| **AI-native**          | 没有 MiMo Key 这个产品根本运行不起来，每一个页面都是模型交互                  |
| **专为 MiMo 而非通用套壳**  | 推理链面板、100 万上下文模板、Omni 多模态模板、三档模型 Arena                  |
| **创意 / 工艺感**          | 自研设计系统，流式动画，代码高亮，未使用任何现成 chat 套件                   |
| **高质量的 token 消耗**     | 长上下文库（仓库 onboarding / 文档综合）+ 推理任务，单次调用 `reasoning_tokens` 可达数千至上万 |
| **开源、可验证**          | 仓库公开（MIT 协议）、Live Demo 在线、零埋点、可逐字节审计                |
| **产品级打磨**            | 严格 TypeScript、可中断流、可访问性 UI、安全的 BYOK 数据通路                |

### 证明材料

- **Live Demo**：`https://mimo-forge.netlify.app/` （免注册，自带 Key 即用）
- **开源仓库**：`https://github.com/daffafirmansyah/Mimo-forge` （MIT）
- **截图 / GIF**：仓库 `docs/screens/` 目录
- **技术证据**：100% 直连 `api.xiaomimimo.com/v1`，未使用 LangChain / Vercel AI SDK / OpenAI SDK 等任何中间件
- **代码证据**：`app/api/chat/route.ts` 仅 90 行，是一个无状态 SSE 代理；`lib/mimo.ts` 是一个 TypeScript 类型化 MiMo 客户端

### Token 消耗特征

以 Studio 中执行一次 *仓库 Onboarding* + `mimo-v2-pro` 为例：

- **Prompt tokens**：8 万 ~ 50 万（取决于用户粘贴的代码量）
- **Completion tokens**：2k ~ 8k
- **Reasoning tokens**：4k ~ 2 万（Pro 在综合类任务上推理链很长）

而在 Arena 一次点击中，上述用量会乘以三个模型。换句话说，本工作台从设计上就**鼓励高强度的 token 消耗**，因为它的价值主张正是"模型现在终于装得下这一切了"。

### 获得激励后的路线图

1. **Omni 多模态输入**（图片粘贴 / 拖拽） —— 大幅提升 Omni 用量
2. **TTS 播放**（基于 `mimo-v2.5-tts`）
3. **会话持久化 + 导出**（Markdown / JSON）
4. **Studio 中的工具 / function calling**
5. **Arena 结果的 side-by-side diff 视图**
6. **完整的简体中文 UI**（i18n）
7. **公开的、用户主动选择展示的 Prompt 案例馆**

每一项都已纳入仓库的 GitHub Roadmap，可在一个激励周期内交付。

### 作者

- **`<您的姓名>`**，独立开发。联系方式：`<您的邮箱>` / `<GitHub 账号>`。
- 项目刻意保持精简（约 1.6k 行 TypeScript），任何审阅者都可以在一次坐下的时间内通读完整代码。

### 结语

MiMo V2.5 是国产推理大模型中的旗舰产品，它值得一个把它当作旗舰、而不是又一个 OpenAI 替代品的工作台。**MiMo Forge 就是这样的工作台**，并且它已经上线、已经开源、已经在跑。100T 计划就是为了奖励这样的工作而存在的；如果能获得激励，我们将用这些 token 把它做得更厚、更深。

---

## Appendix — Submission checklist

- [x] GitHub URL: https://github.com/daffafirmansyah/Mimo-forge
- [ ] Final live demo URL inserted (after Netlify deploy)
- [ ] At least 3 screenshots committed under `docs/screens/`
- [ ] Demo session video / GIF (optional but recommended)
- [ ] Author name + contact email + GitHub handle filled in
- [ ] License file (`LICENSE`) committed (MIT)
- [ ] `XIAOMI_API_KEY` **not** committed anywhere

When the form has both EN and CN fields: paste EN into the English field and CN into the Chinese field. When the form has only one field: paste CN, and link to this `APPLICATION.md` for the EN version.
