"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, FlaskConical, Sparkles } from "lucide-react";
import clsx from "clsx";
import { PROMPT_CATEGORIES, PROMPT_LIBRARY, PromptTemplate } from "@/lib/prompts";
import { ModelBadge } from "@/components/ModelBadge";

export default function PromptsPage() {
  const [active, setActive] = useState<PromptTemplate["category"] | "all">("all");
  const [open, setOpen] = useState<PromptTemplate | null>(null);

  const items = useMemo(
    () => (active === "all" ? PROMPT_LIBRARY : PROMPT_LIBRARY.filter((p) => p.category === active)),
    [active]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-sm text-mimo-300">
          <FlaskConical className="h-4 w-4" /> Prompt Library
        </div>
        <h1 className="mt-1 text-3xl font-semibold text-white">
          Curated prompts tuned for MiMo V2.5
        </h1>
        <p className="mt-2 text-sm text-ink-300">
          Token-heavy starting points that exercise the 1M-token context and reasoning modes. Copy a template
          and open it in the Studio.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActive("all")}
          className={clsx("chip cursor-pointer", active === "all" ? "bg-mimo-500/15 text-mimo-200 ring-1 ring-inset ring-mimo-400/30" : "bg-white/[0.04] text-ink-200 ring-1 ring-inset ring-white/10")}
        >
          All
        </button>
        {PROMPT_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            className={clsx(
              "chip cursor-pointer",
              active === c.id
                ? "bg-mimo-500/15 text-mimo-200 ring-1 ring-inset ring-mimo-400/30"
                : "bg-white/[0.04] text-ink-200 ring-1 ring-inset ring-white/10"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <li key={p.id}>
            <button
              onClick={() => setOpen(p)}
              className="card card-hover flex h-full w-full flex-col p-5 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="chip bg-white/[0.04] text-ink-200 ring-1 ring-inset ring-white/10">
                  {p.category}
                </span>
                <ModelBadge id={p.recommendedModel} />
              </div>
              <div className="mt-3 text-base font-semibold text-white">{p.title}</div>
              <p className="mt-1 line-clamp-3 text-sm text-ink-300">{p.description}</p>
              <pre className="mt-4 line-clamp-4 overflow-hidden rounded-md border border-white/5 bg-black/30 p-2 font-mono text-[11.5px] leading-relaxed text-ink-300">
                {p.body}
              </pre>
            </button>
          </li>
        ))}
      </ul>

      {open && <PromptModal prompt={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function PromptModal({ prompt, onClose }: { prompt: PromptTemplate; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt.body);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* noop */
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden"
      >
        <header className="flex items-start justify-between gap-3 border-b border-white/5 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <ModelBadge id={prompt.recommendedModel} />
              <span className="chip bg-white/[0.04] text-ink-200 ring-1 ring-inset ring-white/10">
                {prompt.category}
              </span>
            </div>
            <h3 className="mt-2 text-lg font-semibold text-white">{prompt.title}</h3>
            <p className="mt-1 text-sm text-ink-300">{prompt.description}</p>
          </div>
          <button onClick={onClose} className="btn-ghost shrink-0" aria-label="Close">
            ✕
          </button>
        </header>

        <pre className="overflow-auto whitespace-pre-wrap break-words bg-black/30 px-5 py-4 font-mono text-[12.5px] leading-relaxed text-ink-100">
          {prompt.body}
        </pre>

        <footer className="flex items-center justify-end gap-2 border-t border-white/5 px-5 py-3">
          <button onClick={copy} className="btn-ghost">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <Link href="/studio" className="btn-primary">
            <Sparkles className="h-4 w-4" /> Open in Studio
          </Link>
        </footer>
      </div>
    </div>
  );
}
