"use client";

import { useEffect, useState } from "react";
import { Gauge } from "lucide-react";
import { EMPTY_USAGE, STORAGE_KEYS, UsageRecord, readJSON } from "@/lib/storage";

function fmt(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

export function TokenMeter({ refreshKey }: { refreshKey?: number }) {
  const [usage, setUsage] = useState<UsageRecord>(EMPTY_USAGE);

  useEffect(() => {
    setUsage(readJSON<UsageRecord>(STORAGE_KEYS.usage, EMPTY_USAGE));
  }, [refreshKey]);

  const total = usage.totalPromptTokens + usage.totalCompletionTokens + usage.totalReasoningTokens;

  return (
    <div className="card flex items-center gap-3 px-3 py-2">
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-mimo-500/15 text-mimo-300 ring-1 ring-inset ring-mimo-400/30">
        <Gauge className="h-4 w-4" />
      </span>
      <div className="flex flex-col">
        <span className="text-[10px] uppercase tracking-wider text-ink-400">Session tokens</span>
        <span className="font-mono text-sm text-white">{fmt(total)}</span>
      </div>
      <div className="hidden gap-3 border-l border-white/10 pl-3 text-[11px] text-ink-300 sm:flex">
        <div>
          <div className="text-ink-400">prompt</div>
          <div className="font-mono text-ink-100">{fmt(usage.totalPromptTokens)}</div>
        </div>
        <div>
          <div className="text-ink-400">output</div>
          <div className="font-mono text-ink-100">{fmt(usage.totalCompletionTokens)}</div>
        </div>
        <div>
          <div className="text-ink-400">reasoning</div>
          <div className="font-mono text-mimo-200">{fmt(usage.totalReasoningTokens)}</div>
        </div>
      </div>
    </div>
  );
}
