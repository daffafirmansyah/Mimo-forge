import { NextRequest } from "next/server";
import { MIMO_DEFAULT_BASE_URL, type MimoChatResponse, type MimoMessage } from "@/lib/mimo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ArenaRequest {
  messages: MimoMessage[];
  models: string[];
  temperature?: number;
  max_tokens?: number;
}

interface ArenaResult {
  model: string;
  ok: boolean;
  latencyMs: number;
  content?: string;
  reasoning?: string | null;
  usage?: MimoChatResponse["usage"];
  error?: string;
}

/**
 * Fans out the same prompt to multiple MiMo models in parallel and returns
 * a structured comparison. Non-streaming, since the Arena UI animates results
 * as they resolve rather than streaming token-by-token.
 */
export async function POST(req: NextRequest) {
  let body: ArenaRequest;
  try {
    body = (await req.json()) as ArenaRequest;
  } catch {
    return Response.json({ error: { message: "Invalid JSON body" } }, { status: 400 });
  }

  if (!Array.isArray(body.models) || body.models.length === 0) {
    return Response.json({ error: { message: "`models` must be a non-empty array" } }, { status: 400 });
  }
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json({ error: { message: "`messages` must be a non-empty array" } }, { status: 400 });
  }

  const userKey = req.headers.get("x-mimo-key") ?? "";
  const apiKey = userKey || process.env.XIAOMI_API_KEY || "";
  if (!apiKey) {
    return Response.json(
      {
        error: {
          message:
            "No MiMo API key provided. Add one in Settings (stored only in your browser) or set XIAOMI_API_KEY on the server.",
        },
      },
      { status: 401 }
    );
  }

  const baseUrl = (
    req.headers.get("x-mimo-base-url") ||
    process.env.MIMO_BASE_URL ||
    MIMO_DEFAULT_BASE_URL
  ).replace(/\/+$/, "");

  const results: ArenaResult[] = await Promise.all(
    body.models.map((model) => runOne(baseUrl, apiKey, model, body))
  );

  return Response.json({ results });
}

async function runOne(
  baseUrl: string,
  apiKey: string,
  model: string,
  body: ArenaRequest
): Promise<ArenaResult> {
  const started = Date.now();
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: body.messages,
        temperature: body.temperature ?? 0.4,
        max_tokens: body.max_tokens,
        stream: false,
      }),
    });
    const text = await res.text();
    const latencyMs = Date.now() - started;
    let parsed: unknown;
    try {
      parsed = text ? JSON.parse(text) : {};
    } catch {
      parsed = { raw: text };
    }
    if (!res.ok) {
      return {
        model,
        ok: false,
        latencyMs,
        error: extractError(parsed) ?? `HTTP ${res.status}`,
      };
    }
    const data = parsed as MimoChatResponse;
    const choice = data.choices?.[0];
    return {
      model,
      ok: true,
      latencyMs,
      content: choice?.message?.content ?? "",
      reasoning: choice?.message?.reasoning_content ?? null,
      usage: data.usage,
    };
  } catch (err) {
    return {
      model,
      ok: false,
      latencyMs: Date.now() - started,
      error: (err as Error).message,
    };
  }
}

function extractError(body: unknown): string | undefined {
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
