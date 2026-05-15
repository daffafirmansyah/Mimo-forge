import { NextRequest } from "next/server";
import { MIMO_DEFAULT_BASE_URL } from "@/lib/mimo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Stateless proxy to the MiMo chat completions endpoint.
 *
 * - Reads the bearer token from the `x-mimo-key` request header (BYOK from
 *   the browser) and falls back to `XIAOMI_API_KEY` only if the user hasn't
 *   configured one in the UI.
 * - Optionally overrides the upstream base URL via the `x-mimo-base-url`
 *   header (also configurable in the UI) or the `MIMO_BASE_URL` env var.
 * - Streams the upstream Server-Sent Events response back unchanged so the
 *   client can parse `reasoning_content` deltas directly.
 */
export async function POST(req: NextRequest) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: { message: "Invalid JSON body" } }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const userKey = req.headers.get("x-mimo-key") ?? "";
  const apiKey = userKey || process.env.XIAOMI_API_KEY || "";
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error: {
          message:
            "No MiMo API key provided. Add one in Settings (stored only in your browser) or set XIAOMI_API_KEY on the server.",
        },
      }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  const baseUrl = (
    req.headers.get("x-mimo-base-url") ||
    process.env.MIMO_BASE_URL ||
    MIMO_DEFAULT_BASE_URL
  ).replace(/\/+$/, "");

  const upstreamUrl = `${baseUrl}/chat/completions`;
  const isStream = Boolean(
    payload && typeof payload === "object" && (payload as Record<string, unknown>).stream
  );

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        Accept: isStream ? "text/event-stream" : "application/json",
      },
      body: JSON.stringify(payload),
      // Tell the runtime not to buffer the streamed body.
      // @ts-expect-error - duplex is a valid undici option in Node 18+.
      duplex: "half",
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: { message: `Upstream fetch failed: ${(err as Error).message}` },
      }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }

  if (isStream && upstream.body) {
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  }

  const text = await upstream.text();
  return new Response(text, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
    },
  });
}
