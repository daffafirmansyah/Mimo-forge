"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { KeyRound, ShieldCheck } from "lucide-react";
import { STORAGE_KEYS, readString } from "@/lib/storage";

/**
 * Shows a non-blocking banner if no MiMo API key is configured.
 * Children are always rendered — features should degrade gracefully if no key
 * is present (e.g. by calling the API anyway and surfacing the 401).
 */
export function ApiKeyGate({ children }: { children: React.ReactNode }) {
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  useEffect(() => {
    setHasKey(Boolean(readString(STORAGE_KEYS.apiKey)));
    function onStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEYS.apiKey) {
        setHasKey(Boolean(e.newValue));
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <>
      {hasKey === false && (
        <div className="border-b border-mimo-400/20 bg-gradient-to-r from-mimo-500/10 via-mimo-500/5 to-transparent">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-start gap-3">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-mimo-300" />
              <div className="text-sm">
                <div className="font-medium text-white">No MiMo API key configured</div>
                <div className="text-ink-300">
                  Add your key in Settings to start streaming. We never store keys server-side — they
                  live only in your browser's <span className="font-mono text-mimo-200">localStorage</span>.
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs text-ink-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Bring-your-own-key
              </span>
              <Link href="/settings" className="btn-primary">
                Add key
              </Link>
            </div>
          </div>
        </div>
      )}
      {children}
    </>
  );
}
