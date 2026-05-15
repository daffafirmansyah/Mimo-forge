/**
 * Xiaomi MiMo V2.5 model registry.
 * Source: https://docs.openclaw.ai/providers/xiaomi
 *          https://platform.xiaomimimo.com/docs/api/chat/openai-api
 */

export type MimoModelId = "mimo-v2-flash" | "mimo-v2-pro" | "mimo-v2-omni";

export interface MimoModel {
  id: MimoModelId;
  name: string;
  tagline: string;
  reasoning: boolean;
  multimodal: boolean;
  contextWindow: number;
  maxOutputTokens: number;
  bestFor: string[];
  accent: "flash" | "pro" | "omni";
}

export const MIMO_MODELS: MimoModel[] = [
  {
    id: "mimo-v2-flash",
    name: "MiMo V2 Flash",
    tagline: "Fast general-purpose text model",
    reasoning: false,
    multimodal: false,
    contextWindow: 262_144,
    maxOutputTokens: 8_192,
    bestFor: ["Drafting", "Summarisation", "Classification", "Quick Q&A"],
    accent: "flash",
  },
  {
    id: "mimo-v2-pro",
    name: "MiMo V2 Pro",
    tagline: "Reasoning flagship with a 1M token context",
    reasoning: true,
    multimodal: false,
    contextWindow: 1_048_576,
    maxOutputTokens: 32_000,
    bestFor: ["Long-document analysis", "Multi-step reasoning", "Code generation", "Agentic workflows"],
    accent: "pro",
  },
  {
    id: "mimo-v2-omni",
    name: "MiMo V2 Omni",
    tagline: "Multimodal reasoning across text and images",
    reasoning: true,
    multimodal: true,
    contextWindow: 262_144,
    maxOutputTokens: 32_000,
    bestFor: ["Vision tasks", "Diagram understanding", "Screenshot QA", "OCR-heavy reasoning"],
    accent: "omni",
  },
];

export const DEFAULT_MODEL: MimoModelId = "mimo-v2-pro";

export function getModel(id: string | null | undefined): MimoModel {
  return MIMO_MODELS.find((m) => m.id === id) ?? MIMO_MODELS[1];
}

export const ACCENT_CLASSES: Record<MimoModel["accent"], { text: string; bg: string; ring: string; chip: string }> = {
  flash: {
    text: "text-sky-300",
    bg: "bg-sky-500/10",
    ring: "ring-sky-400/40",
    chip: "bg-sky-500/15 text-sky-200 ring-1 ring-inset ring-sky-400/30",
  },
  pro: {
    text: "text-mimo-300",
    bg: "bg-mimo-500/10",
    ring: "ring-mimo-400/40",
    chip: "bg-mimo-500/15 text-mimo-200 ring-1 ring-inset ring-mimo-400/30",
  },
  omni: {
    text: "text-violet-300",
    bg: "bg-violet-500/10",
    ring: "ring-violet-400/40",
    chip: "bg-violet-500/15 text-violet-200 ring-1 ring-inset ring-violet-400/30",
  },
};
