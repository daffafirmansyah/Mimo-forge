"use client";

import { useState } from "react";
import { AlertTriangle, Brain, Clock, Hash, Play, Swords } from "lucide-react";
import clsx from "clsx";
import { ACCENT_CLASSES, MIMO_MODELS, MimoModelId, getModel } from "@/lib/models";
import { MimoUsage } from "@/lib/mimo";
import { STORAGE_KEYS, readString, recordUsage } from "@/lib/storage";
import { ModelBadge } from "@/components/ModelBadge";
import { Markdown } from "@/components/Markdown";
import { ReasoningPanel } from "@/components/ReasoningPanel";
import { TokenMeter } from "@/components/TokenMeter";

interface ArenaResult {
  model: MimoModelId;
  ok: boolean;
  latencyMs: number;
  content?: string;
  reasoning?: string | null;
  usage?: MimoUsage;
  error?: string;
}

const DEFAULT_PROMPT =
  "I have a Postgres table with 30M rows of `events(user_id, type, payload jsonb, created_at)`. " +
  "I need a query that returns the top 10 users by distinct event types in the last 7 days, plus a sketch of " +
  "the index strategy and an estimate of cost. Show your reasoning.";

const ALL_MODELS: MimoModelId[] = ["mimo-v2-flash", "mimo-v2-pro", "mimo-v2-omni"];

export function Arena() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [selected, setSelected] = useState<Set<MimoModelId>>(new Set(ALL_MODELS));
  const [results, setResults] = useState<Record<string, ArenaResult | "loading">>({});
  const [busy, setBusy] = useState(false);
  const [usageTick, setUsageTick] = useState(0);

  function toggle(id: MimoModelId) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function run() {
    if (!prompt.trim() || selected.size === 0 || busy) return;
    const models = Array.from(selected);
    setBusy(true);
    setResults(Object.fromEntries(models.map((m) => [m, "loading" as const])));

    const apiKey = readString(STORAGE_KEYS.apiKey) ?? "";
    const baseUrl = readString(STORAGE_KEYS.baseUrl) ?? "";

    try {
      const res = await fetch("/api/arena", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { "x-mimo-key": apiKey } : {}),
          ...(baseUrl ? { "x-mimo-base-url": baseUrl } : {}),
        },
        body: JSON.stringify({
          models,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.4,
        }),
      });
      const data = (await res.json()) as { results?: ArenaResult[]; error?: { message: string } };
      if (data.error) {
        const errMap: Record<string, ArenaResult> = {};
        for (const m of models) {
          errMap[m] = { model: m, ok: false, latencyMs: 0, error: data.error.message };
        }
        setResults(errMap);
        return;
      }
      const map: Record<string, ArenaResult> = {};
      for (const r of data.results ?? []) {
        map[r.model] = r;
        if (r.usage) recordUsage(r.usage);
      }
      setResults(map);
      setUsageTick((t) => t + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-sm text-mimo-300">
            <Swords className="h-4 w-4" /> Model Arena
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-white">Compare MiMo models side-by-side</h1>
          <p className="mt-1 text-sm text-ink-300">
            Send the same prompt to multiple models in parallel. Compare answer quality, reasoning depth, latency,
            and token usage.
          </p>
        </div>
        <TokenMeter refreshKey={usageTick} />
      </header>

      <div className="card p-4 sm:p-5">
        <label className="label">Prompt</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          className="input mt-2 resize-y text-sm"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label">Pit against</span>
            {MIMO_MODELS.map((m) => {
              const active = selected.has(m.id);
              const a = ACCENT_CLASSES[m.accent];
              return (
                <button
                  key={m.id}
                  onClick={() => toggle(m.id)}
                  className={clsx(
                    "chip cursor-pointer transition-colors",
                    active
                      ? a.chip
                      : "bg-white/[0.03] text-ink-300 ring-1 ring-inset ring-white/10 hover:text-white"
                  )}
                >
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                  {m.name}
                </button>
              );
            })}
          </div>
          <button
            onClick={run}
            disabled={busy || selected.size === 0 || !prompt.trim()}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="h-4 w-4" /> {busy ? "Running…" : "Run arena"}
          </button>
        </div>
      </div>

      {Object.keys(results).length === 0 ? (
        <div className="card flex h-64 items-center justify-center text-sm text-ink-400">
          Results will appear here.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {Array.from(selected).map((id) => (
            <ResultCard key={id} id={id} result={results[id]} />
          ))}
        </div>
      )}
    </div>
  );
}

function ResultCard({ id, result }: { id: MimoModelId; result: ArenaResult | "loading" | undefined }) {
  const meta = getModel(id);
  const accent = ACCENT_CLASSES[meta.accent];

  return (
    <div className={clsx("card overflow-hidden ring-1 ring-inset", accent.ring)}>
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <ModelBadge id={id} size="md" />
        <Stats result={result} />
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-4">
        {!result || result === "loading" ? (
          <LoadingSkeleton />
        ) : result.error ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/[0.06] p-3 text-sm text-red-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{result.error}</span>
          </div>
        ) : (
          <>
            {result.reasoning ? <ReasoningPanel reasoning={result.reasoning} /> : null}
            {result.content ? <Markdown>{result.content}</Markdown> : <span className="text-ink-400">No content</span>}
          </>
        )}
      </div>
    </div>
  );
}

function Stats({ result }: { result: ArenaResult | "loading" | undefined }) {
  if (!result || result === "loading") {
    return <span className="text-xs text-ink-400">running…</span>;
  }
  if (result.error) {
    return <span className="text-xs text-red-300">failed</span>;
  }
  const reasoning = result.usage?.completion_tokens_details?.reasoning_tokens ?? 0;
  return (
    <div className="flex items-center gap-3 text-[11px] text-ink-300">
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3 w-3" /> {(result.latencyMs / 1000).toFixed(2)}s
      </span>
      <span className="inline-flex items-center gap-1">
        <Hash className="h-3 w-3" /> {result.usage?.total_tokens ?? 0}t
      </span>
      {reasoning > 0 && (
        <span className="inline-flex items-center gap-1 text-mimo-200">
          <Brain className="h-3 w-3" /> {reasoning}r
        </span>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-2">
      {[60, 92, 78, 88, 64, 80, 70].map((w, i) => (
        <div
          key={i}
          className="h-3 animate-pulse rounded bg-gradient-to-r from-white/[0.04] via-white/[0.08] to-white/[0.04] bg-[length:200%_100%]"
          style={{ width: `${w}%`, animation: "shimmer 1.5s linear infinite" }}
        />
      ))}
    </div>
  );
}
