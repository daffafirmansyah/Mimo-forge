"use client";

import { useState } from "react";
import { Brain, ChevronDown, ChevronUp } from "lucide-react";
import clsx from "clsx";

export function ReasoningPanel({
  reasoning,
  streaming,
}: {
  reasoning: string;
  streaming?: boolean;
}) {
  const [open, setOpen] = useState(true);
  if (!reasoning) return null;
  return (
    <div className="my-2 overflow-hidden rounded-xl border border-mimo-400/20 bg-mimo-500/[0.04]">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-3 py-2 text-left"
      >
        <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-mimo-300">
          <Brain className="h-3.5 w-3.5" />
          Reasoning chain
          {streaming && (
            <span className="ml-1 inline-flex items-center gap-1 text-[10px] text-mimo-200">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-mimo-300" />
              streaming
            </span>
          )}
        </span>
        {open ? <ChevronUp className="h-3.5 w-3.5 text-ink-300" /> : <ChevronDown className="h-3.5 w-3.5 text-ink-300" />}
      </button>
      <div
        className={clsx(
          "overflow-hidden transition-[max-height] duration-300 ease-out",
          open ? "max-h-[600px]" : "max-h-0"
        )}
      >
        <pre className="max-h-[600px] overflow-auto whitespace-pre-wrap break-words border-t border-mimo-400/15 bg-black/20 px-3 py-2 font-mono text-[12.5px] leading-relaxed text-ink-100">
          {reasoning}
        </pre>
      </div>
    </div>
  );
}
