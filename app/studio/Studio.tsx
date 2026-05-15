"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Brain,
  Eraser,
  Send,
  Square,
  Thermometer,
  UserRound,
  Bot,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import clsx from "clsx";
import { DEFAULT_MODEL, MIMO_MODELS, MimoModelId, getModel, ACCENT_CLASSES } from "@/lib/models";
import { MimoMessage, MimoStreamChunk } from "@/lib/mimo";
import { STORAGE_KEYS, readString, writeString, recordUsage } from "@/lib/storage";
import { Markdown } from "@/components/Markdown";
import { ReasoningPanel } from "@/components/ReasoningPanel";
import { TokenMeter } from "@/components/TokenMeter";
import { ModelBadge } from "@/components/ModelBadge";

interface UiMessage {
  id: string;
  role: "system" | "user" | "assistant";
  content: string;
  reasoning?: string;
  model?: MimoModelId;
  streaming?: boolean;
  error?: string;
}

const DEFAULT_SYSTEM =
  "You are MiMo, a sharp, terse senior engineer. Use markdown. When asked to code, include runnable examples. When asked to reason, show your work.";

const STARTERS = [
  "Explain CRDTs to me in 200 words, then implement a simple LWW register in TypeScript.",
  "Here is a 4k-line Express route file — refactor it into a layered structure.",
  "Walk me through what happens, step by step, when I type `git push` into a fresh repo.",
  "Design the schema for a multi-tenant feature flag service. Justify every trade-off.",
];

export function Studio() {
  const [model, setModel] = useState<MimoModelId>(DEFAULT_MODEL);
  const [system, setSystem] = useState(DEFAULT_SYSTEM);
  const [temperature, setTemperature] = useState(0.4);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [usageTick, setUsageTick] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Hydrate model preference from localStorage.
  useEffect(() => {
    const saved = readString(STORAGE_KEYS.model) as MimoModelId | null;
    if (saved && MIMO_MODELS.some((m) => m.id === saved)) setModel(saved);
  }, []);

  useEffect(() => {
    writeString(STORAGE_KEYS.model, model);
  }, [model]);

  // Auto-scroll on new content.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = useCallback(
    async (override?: string) => {
      const text = (override ?? input).trim();
      if (!text || busy) return;

      const userMsg: UiMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
      };
      const assistantMsg: UiMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
        reasoning: "",
        model,
        streaming: true,
      };

      const apiMessages: MimoMessage[] = [
        { role: "system", content: system },
        ...messages
          .filter((m) => m.role !== "system" && !m.error)
          .map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: text },
      ];

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setInput("");
      setBusy(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const apiKey = readString(STORAGE_KEYS.apiKey) ?? "";
      const baseUrl = readString(STORAGE_KEYS.baseUrl) ?? "";

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            ...(apiKey ? { "x-mimo-key": apiKey } : {}),
            ...(baseUrl ? { "x-mimo-base-url": baseUrl } : {}),
          },
          body: JSON.stringify({
            model,
            stream: true,
            temperature,
            messages: apiMessages,
          }),
        });

        if (!res.ok || !res.body) {
          const errText = await res.text().catch(() => "");
          let msg = `HTTP ${res.status}`;
          try {
            const parsed = JSON.parse(errText);
            msg = parsed?.error?.message ?? msg;
          } catch {
            /* keep raw */
          }
          patchAssistant(assistantMsg.id, { error: msg, streaming: false });
          return;
        }

        await consumeSse(res.body, (chunk) => {
          const delta = chunk.choices?.[0]?.delta;
          if (delta?.content) {
            appendAssistant(assistantMsg.id, { content: delta.content });
          }
          if (delta?.reasoning_content) {
            appendAssistant(assistantMsg.id, { reasoning: delta.reasoning_content });
          }
          if (chunk.usage) {
            recordUsage(chunk.usage);
            setUsageTick((t) => t + 1);
          }
        });

        patchAssistant(assistantMsg.id, { streaming: false });
      } catch (err) {
        const e = err as Error;
        if (e.name === "AbortError") {
          patchAssistant(assistantMsg.id, { streaming: false });
        } else {
          patchAssistant(assistantMsg.id, { error: e.message, streaming: false });
        }
      } finally {
        setBusy(false);
        abortRef.current = null;
      }
    },
    [input, busy, model, system, messages, temperature]
  );

  function appendAssistant(id: string, patch: { content?: string; reasoning?: string }) {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              content: m.content + (patch.content ?? ""),
              reasoning: (m.reasoning ?? "") + (patch.reasoning ?? ""),
            }
          : m
      )
    );
  }

  function patchAssistant(id: string, patch: Partial<UiMessage>) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }

  function abort() {
    abortRef.current?.abort();
  }

  function reset() {
    abort();
    setMessages([]);
  }

  const modelMeta = useMemo(() => getModel(model), [model]);
  const accent = ACCENT_CLASSES[modelMeta.accent];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="label">Model</label>
          <div className="flex rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
            {MIMO_MODELS.map((m) => {
              const active = m.id === model;
              const a = ACCENT_CLASSES[m.accent];
              return (
                <button
                  key={m.id}
                  onClick={() => setModel(m.id)}
                  className={clsx(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    active ? `${a.bg} ${a.text}` : "text-ink-300 hover:text-white"
                  )}
                  title={m.tagline}
                >
                  {m.name.replace("MiMo V2 ", "")}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="label inline-flex items-center gap-1">
            <Thermometer className="h-3.5 w-3.5" /> Temp
          </label>
          <input
            type="range"
            min={0}
            max={1.2}
            step={0.05}
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="h-1 w-28 cursor-pointer appearance-none rounded-full bg-white/10 accent-mimo-400"
          />
          <span className="w-8 font-mono text-xs text-ink-200">{temperature.toFixed(2)}</span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <TokenMeter refreshKey={usageTick} />
          <button onClick={reset} className="btn-ghost" title="Clear conversation">
            <Eraser className="h-4 w-4" /> <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* System prompt */}
      <details className="card group">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm">
          <span className="label">System prompt</span>
          <span className="ml-3 text-ink-200 group-open:hidden">{system.slice(0, 90)}…</span>
        </summary>
        <div className="border-t border-white/5 p-4">
          <textarea
            value={system}
            onChange={(e) => setSystem(e.target.value)}
            rows={3}
            className="input resize-y font-mono text-[13px]"
          />
        </div>
      </details>

      {/* Conversation */}
      <div
        ref={scrollRef}
        className="card flex h-[60vh] min-h-[440px] flex-col overflow-y-auto p-4 sm:p-6"
      >
        {messages.length === 0 ? (
          <EmptyState model={modelMeta.name} accent={accent} onPick={send} />
        ) : (
          <ul className="space-y-5">
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
          </ul>
        )}
      </div>

      {/* Composer */}
      <div className="card p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                send();
              }
            }}
            rows={Math.min(8, Math.max(2, input.split("\n").length))}
            placeholder={`Message ${modelMeta.name}…  (⌘/Ctrl + Enter to send)`}
            className="input resize-none border-0 bg-transparent px-2 py-2 focus:bg-transparent"
          />
          {busy ? (
            <button onClick={abort} className="btn-ghost shrink-0" title="Stop streaming">
              <Square className="h-4 w-4" /> Stop
            </button>
          ) : (
            <button
              onClick={() => send()}
              disabled={!input.trim()}
              className="btn-primary shrink-0 disabled:cursor-not-allowed disabled:opacity-50"
              title="Send (⌘/Ctrl + Enter)"
            >
              <Send className="h-4 w-4" /> Send
            </button>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between px-2 text-[11px] text-ink-400">
          <span>
            Connected to <span className="font-mono text-ink-200">api.xiaomimimo.com</span> · Streaming SSE
          </span>
          <span className="inline-flex items-center gap-1">
            <Brain className="h-3 w-3" /> Reasoning visible for Pro &amp; Omni
          </span>
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  model,
  accent,
  onPick,
}: {
  model: string;
  accent: { text: string; bg: string };
  onPick: (text: string) => void;
}) {
  return (
    <div className="m-auto max-w-2xl text-center">
      <span className={clsx("inline-flex h-10 w-10 items-center justify-center rounded-xl", accent.bg, accent.text)}>
        <Sparkles className="h-5 w-5" />
      </span>
      <h2 className="mt-4 text-2xl font-semibold text-white">Talk to {model}</h2>
      <p className="mt-2 text-sm text-ink-300">
        Pick a starter or write your own. The reasoning chain — when the model emits one — will appear above the
        answer.
      </p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {STARTERS.map((s) => (
          <li key={s}>
            <button
              onClick={() => onPick(s)}
              className="card card-hover w-full p-3 text-left text-sm leading-relaxed text-ink-100"
            >
              {s}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MessageBubble({ message }: { message: UiMessage }) {
  const isUser = message.role === "user";
  return (
    <li className={clsx("flex animate-fade-in gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <div
        className={clsx(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
          isUser
            ? "bg-white/[0.06] text-ink-100 ring-white/10"
            : "bg-mimo-500/15 text-mimo-200 ring-mimo-400/30"
        )}
      >
        {isUser ? <UserRound className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
      </div>
      <div className={clsx("min-w-0 max-w-[88%]", isUser ? "items-end" : "items-start")}>
        {!isUser && message.model && (
          <div className="mb-1">
            <ModelBadge id={message.model} />
          </div>
        )}
        {!isUser && message.reasoning ? (
          <ReasoningPanel reasoning={message.reasoning} streaming={message.streaming} />
        ) : null}
        {message.error ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/[0.06] px-3 py-2 text-sm text-red-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{message.error}</span>
          </div>
        ) : (
          <div
            className={clsx(
              "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
              isUser
                ? "bg-mimo-500/20 text-white ring-1 ring-inset ring-mimo-400/20"
                : "bg-white/[0.04] text-ink-50 ring-1 ring-inset ring-white/10"
            )}
          >
            {isUser ? (
              <div className="whitespace-pre-wrap">{message.content}</div>
            ) : message.content ? (
              <Markdown>{message.content}</Markdown>
            ) : (
              <TypingDots />
            )}
          </div>
        )}
      </div>
    </li>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 text-ink-300">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-300 [animation-delay:0ms]" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-300 [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-300 [animation-delay:300ms]" />
    </span>
  );
}

/**
 * Parse a Server-Sent Events stream from a Fetch response body and invoke
 * `onChunk` for each parsed JSON event.
 */
async function consumeSse(
  body: ReadableStream<Uint8Array>,
  onChunk: (chunk: MimoStreamChunk) => void
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let sep: number;
      while ((sep = buffer.indexOf("\n\n")) >= 0) {
        const raw = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        const dataLines = raw
          .split("\n")
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trimStart());
        if (dataLines.length === 0) continue;
        const data = dataLines.join("\n");
        if (data === "[DONE]") return;
        try {
          onChunk(JSON.parse(data) as MimoStreamChunk);
        } catch {
          /* skip malformed */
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
