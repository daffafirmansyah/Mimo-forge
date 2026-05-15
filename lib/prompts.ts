/**
 * Curated prompt library, tuned for MiMo V2.5's reasoning + long-context
 * strengths. Each prompt is intentionally token-heavy so the workbench
 * demonstrates productive use of MiMo credits.
 */

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: "coding" | "research" | "writing" | "agent" | "vision";
  recommendedModel: "mimo-v2-flash" | "mimo-v2-pro" | "mimo-v2-omni";
  body: string;
}

export const PROMPT_LIBRARY: PromptTemplate[] = [
  {
    id: "code-review",
    title: "Rigorous Code Review",
    description: "Multi-pass code review covering correctness, security, performance, and style.",
    category: "coding",
    recommendedModel: "mimo-v2-pro",
    body: [
      "You are a senior staff engineer performing a rigorous code review.",
      "Analyse the code below in four passes:",
      "  1. Correctness — bugs, edge cases, race conditions, error handling.",
      "  2. Security — input validation, auth, secrets handling, injection vectors.",
      "  3. Performance — algorithmic complexity, allocations, IO patterns.",
      "  4. Maintainability — naming, structure, testability, documentation.",
      "For every issue you raise, include: severity (P0/P1/P2), location, root cause, and a concrete patch.",
      "Finish with a prioritised refactor plan.",
      "",
      "```",
      "// paste your code here",
      "```",
    ].join("\n"),
  },
  {
    id: "spec-to-code",
    title: "Spec → Production Code",
    description: "Translate a feature specification into production-grade TypeScript with tests.",
    category: "coding",
    recommendedModel: "mimo-v2-pro",
    body: [
      "Act as a senior TypeScript engineer.",
      "Given the specification below, produce:",
      "  1. A typed module implementation (TypeScript, strict mode).",
      "  2. A table of edge cases you considered.",
      "  3. A Vitest suite covering happy paths, edge cases, and failure modes.",
      "  4. A short README section describing usage.",
      "",
      "Specification:",
      "<describe the feature, inputs, outputs, invariants, and non-goals>",
    ].join("\n"),
  },
  {
    id: "repo-onboarding",
    title: "Repository Onboarding Brief",
    description: "Drop in a long README/codebase and get a structured onboarding brief.",
    category: "research",
    recommendedModel: "mimo-v2-pro",
    body: [
      "You are onboarding a new engineer to an unfamiliar codebase.",
      "Read the material between the <repo> tags and produce:",
      "  1. A one-paragraph mission statement of the project.",
      "  2. A module map (name → responsibility → key files).",
      "  3. The five most important data structures, with annotated TypeScript types.",
      "  4. A request lifecycle walkthrough (entry point → response).",
      "  5. The top three risk areas and what to look out for.",
      "",
      "<repo>",
      "// paste README, key source files, package manifest, etc.",
      "</repo>",
    ].join("\n"),
  },
  {
    id: "long-doc-synthesis",
    title: "Long-Document Synthesis",
    description: "Synthesise a structured brief from multiple long documents (uses MiMo's 1M context).",
    category: "research",
    recommendedModel: "mimo-v2-pro",
    body: [
      "You are a senior analyst. Read every document between the <doc> tags carefully.",
      "Produce a synthesis with:",
      "  - Executive summary (≤ 200 words).",
      "  - Cross-document themes (with citations like [doc-2 §3]).",
      "  - Contradictions or open questions.",
      "  - Recommended next actions, ranked by impact × effort.",
      "",
      "<doc id=\"doc-1\" title=\"...\"> ... </doc>",
      "<doc id=\"doc-2\" title=\"...\"> ... </doc>",
    ].join("\n"),
  },
  {
    id: "agent-planner",
    title: "Agentic Task Planner",
    description: "Decompose an ambiguous goal into a verifiable plan with tool calls and checkpoints.",
    category: "agent",
    recommendedModel: "mimo-v2-pro",
    body: [
      "You are the planner for an autonomous coding agent.",
      "Given the GOAL below, produce a JSON plan with this schema:",
      "  { \"goal\": string,",
      "    \"assumptions\": string[],",
      "    \"steps\": [ { \"id\": string, \"action\": string, \"tool\": string,",
      "                  \"inputs\": object, \"success_check\": string,",
      "                  \"rollback\": string } ],",
      "    \"risks\": [ { \"description\": string, \"mitigation\": string } ] }",
      "Plans must be executable, observable, and idempotent where possible.",
      "",
      "GOAL: <describe the goal>",
    ].join("\n"),
  },
  {
    id: "diff-explainer",
    title: "Diff Explainer",
    description: "Explain a git diff to a non-author reviewer, surfacing intent and risk.",
    category: "coding",
    recommendedModel: "mimo-v2-flash",
    body: [
      "Explain the following diff to a teammate who did not write it.",
      "Cover: (a) the intent of the change, (b) what it touches, (c) the riskiest hunk,",
      "(d) suggested manual test steps, and (e) anything you'd push back on.",
      "",
      "```diff",
      "// paste the diff",
      "```",
    ].join("\n"),
  },
  {
    id: "screenshot-bug",
    title: "Screenshot → Bug Report",
    description: "Convert a UI screenshot into a structured bug report. (Use MiMo V2 Omni.)",
    category: "vision",
    recommendedModel: "mimo-v2-omni",
    body: [
      "You are a QA engineer. Look at the attached screenshot and produce a bug report:",
      "  - Title (imperative voice).",
      "  - Environment (inferred).",
      "  - Steps to reproduce (numbered).",
      "  - Expected vs. actual behaviour.",
      "  - Severity (S1–S4) and rationale.",
      "  - A first hypothesis for the root cause.",
      "(Attach the screenshot via the Omni input.)",
    ].join("\n"),
  },
  {
    id: "tech-essay",
    title: "Long-form Technical Essay",
    description: "Draft a publishable technical essay with strong structure and citations.",
    category: "writing",
    recommendedModel: "mimo-v2-pro",
    body: [
      "Write a 1500-word technical essay aimed at experienced engineers.",
      "Structure: hook → problem framing → mental model → worked example → trade-offs → closing.",
      "Cite at least three primary sources (papers, RFCs, official docs).",
      "Voice: precise, opinionated, free of marketing language.",
      "",
      "Topic: <your topic>",
    ].join("\n"),
  },
];

export const PROMPT_CATEGORIES: Array<{ id: PromptTemplate["category"]; label: string }> = [
  { id: "coding", label: "Coding" },
  { id: "research", label: "Research" },
  { id: "writing", label: "Writing" },
  { id: "agent", label: "Agent" },
  { id: "vision", label: "Vision" },
];
