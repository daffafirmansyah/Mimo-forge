/**
 * LocalStorage helpers. All values are namespaced under `mimo-forge:` so we
 * don't collide with anything else hosted on the same origin.
 */

const NS = "mimo-forge:";

export const STORAGE_KEYS = {
  apiKey: `${NS}api-key`,
  baseUrl: `${NS}base-url`,
  model: `${NS}model`,
  conversations: `${NS}conversations`,
  usage: `${NS}usage`,
} as const;

export function readString(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeString(key: string, value: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* quota or privacy-mode: ignore */
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  const raw = readString(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON<T>(key: string, value: T): void {
  writeString(key, JSON.stringify(value));
}

export interface UsageRecord {
  totalPromptTokens: number;
  totalCompletionTokens: number;
  totalReasoningTokens: number;
  totalRequests: number;
  lastUpdated: number;
}

export const EMPTY_USAGE: UsageRecord = {
  totalPromptTokens: 0,
  totalCompletionTokens: 0,
  totalReasoningTokens: 0,
  totalRequests: 0,
  lastUpdated: 0,
};

export function recordUsage(usage: {
  prompt_tokens?: number;
  completion_tokens?: number;
  completion_tokens_details?: { reasoning_tokens?: number };
}): UsageRecord {
  const current = readJSON<UsageRecord>(STORAGE_KEYS.usage, EMPTY_USAGE);
  const next: UsageRecord = {
    totalPromptTokens: current.totalPromptTokens + (usage.prompt_tokens ?? 0),
    totalCompletionTokens: current.totalCompletionTokens + (usage.completion_tokens ?? 0),
    totalReasoningTokens:
      current.totalReasoningTokens + (usage.completion_tokens_details?.reasoning_tokens ?? 0),
    totalRequests: current.totalRequests + 1,
    lastUpdated: Date.now(),
  };
  writeJSON(STORAGE_KEYS.usage, next);
  return next;
}
