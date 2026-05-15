/**
 * Typed client for the Xiaomi MiMo OpenAI-compatible chat completions API.
 *
 * Base URL  : https://api.xiaomimimo.com/v1
 * Reference : https://platform.xiaomimimo.com/docs/api/chat/openai-api
 *
 * The endpoint follows the OpenAI Chat Completions contract with two MiMo-
 * specific extensions surfaced in the response:
 *
 *   - `choices[].message.reasoning_content` — chain-of-thought emitted by
 *     reasoning-capable models (mimo-v2-pro, mimo-v2-omni).
 *   - `usage.completion_tokens_details.reasoning_tokens` — token count of
 *     the reasoning trace, separate from `completion_tokens`.
 */

export const MIMO_DEFAULT_BASE_URL = "https://api.xiaomimimo.com/v1";

export type MimoRole = "system" | "user" | "assistant";

export interface MimoMessage {
  role: MimoRole;
  content: string;
}

export interface MimoChatRequest {
  model: string;
  messages: MimoMessage[];
  stream?: boolean;
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  stop?: string | string[];
}

export interface MimoUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  completion_tokens_details?: {
    reasoning_tokens?: number;
  };
  prompt_tokens_details?: {
    cached_tokens?: number;
  };
}

export interface MimoChatChoice {
  index: number;
  finish_reason: string | null;
  message: {
    role: MimoRole;
    content: string | null;
    reasoning_content?: string | null;
  };
}

export interface MimoChatResponse {
  id: string;
  object: "chat.completion";
  created: number;
  model: string;
  choices: MimoChatChoice[];
  usage?: MimoUsage;
}

export interface MimoStreamDelta {
  role?: MimoRole;
  content?: string | null;
  reasoning_content?: string | null;
}

export interface MimoStreamChunk {
  id: string;
  object: "chat.completion.chunk";
  created: number;
  model: string;
  choices: Array<{
    index: number;
    delta: MimoStreamDelta;
    finish_reason: string | null;
  }>;
  usage?: MimoUsage;
}

export interface MimoClientOptions {
  apiKey: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export class MimoApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, body: unknown, message?: string) {
    super(message ?? `MiMo API error (${status})`);
    this.name = "MimoApiError";
    this.status = status;
    this.body = body;
  }
}

export class MimoClient {
  private apiKey: string;
  private baseUrl: string;
  private fetchImpl: typeof fetch;

  constructor(opts: MimoClientOptions) {
    if (!opts.apiKey) throw new Error("MimoClient: apiKey is required");
    this.apiKey = opts.apiKey;
    this.baseUrl = (opts.baseUrl ?? MIMO_DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.fetchImpl = opts.fetchImpl ?? fetch;
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.apiKey}`,
      ...extra,
    };
  }

  /**
   * Non-streaming chat completion.
   */
  async chat(req: MimoChatRequest, signal?: AbortSignal): Promise<MimoChatResponse> {
    const res = await this.fetchImpl(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ ...req, stream: false }),
      signal,
    });
    const raw = await res.text();
    let parsed: unknown;
    try {
      parsed = raw ? JSON.parse(raw) : {};
    } catch {
      parsed = { raw };
    }
    if (!res.ok) {
      throw new MimoApiError(res.status, parsed, extractErrorMessage(parsed));
    }
    return parsed as MimoChatResponse;
  }

  /**
   * Streaming chat completion using Server-Sent Events. Yields parsed chunks
   * including any `reasoning_content` deltas surfaced by MiMo Pro / Omni.
   */
  async *stream(req: MimoChatRequest, signal?: AbortSignal): AsyncGenerator<MimoStreamChunk> {
    const res = await this.fetchImpl(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: this.headers({ Accept: "text/event-stream" }),
      body: JSON.stringify({ ...req, stream: true }),
      signal,
    });

    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => "");
      let parsed: unknown = text;
      try {
        parsed = JSON.parse(text);
      } catch {
        /* keep raw */
      }
      throw new MimoApiError(res.status, parsed, extractErrorMessage(parsed));
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let sepIndex: number;
        // SSE events are separated by a blank line (\n\n).
        while ((sepIndex = buffer.indexOf("\n\n")) >= 0) {
          const rawEvent = buffer.slice(0, sepIndex);
          buffer = buffer.slice(sepIndex + 2);
          const data = parseSseData(rawEvent);
          if (data === null) continue;
          if (data === "[DONE]") return;
          try {
            yield JSON.parse(data) as MimoStreamChunk;
          } catch {
            // ignore malformed chunk
          }
        }
      }
    } finally {
      try {
        reader.releaseLock();
      } catch {
        /* noop */
      }
    }
  }
}

function parseSseData(rawEvent: string): string | null {
  const lines = rawEvent.split("\n");
  const dataLines: string[] = [];
  for (const line of lines) {
    if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }
  if (dataLines.length === 0) return null;
  return dataLines.join("\n");
}

function extractErrorMessage(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const anyBody = body as Record<string, unknown>;
  const err = anyBody.error;
  if (err && typeof err === "object" && "message" in (err as object)) {
    const m = (err as Record<string, unknown>).message;
    if (typeof m === "string") return m;
  }
  if (typeof anyBody.message === "string") return anyBody.message as string;
  return undefined;
}
