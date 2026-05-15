"use client";

import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, KeyRound, RotateCcw, Save, ShieldCheck, Trash2 } from "lucide-react";
import { STORAGE_KEYS, readString, writeString } from "@/lib/storage";
import { MIMO_DEFAULT_BASE_URL } from "@/lib/mimo";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [reveal, setReveal] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testStatus, setTestStatus] = useState<null | { ok: boolean; message: string }>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    setApiKey(readString(STORAGE_KEYS.apiKey) ?? "");
    setBaseUrl(readString(STORAGE_KEYS.baseUrl) ?? "");
  }, []);

  function save() {
    writeString(STORAGE_KEYS.apiKey, apiKey.trim() || null);
    writeString(STORAGE_KEYS.baseUrl, baseUrl.trim() || null);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
    // Notify other components / tabs.
    window.dispatchEvent(
      new StorageEvent("storage", { key: STORAGE_KEYS.apiKey, newValue: apiKey })
    );
  }

  function clearAll() {
    if (!confirm("Clear API key, base URL, and usage stats from this browser?")) return;
    writeString(STORAGE_KEYS.apiKey, null);
    writeString(STORAGE_KEYS.baseUrl, null);
    writeString(STORAGE_KEYS.usage, null);
    setApiKey("");
    setBaseUrl("");
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEYS.apiKey, newValue: null }));
  }

  async function test() {
    setTesting(true);
    setTestStatus(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { "x-mimo-key": apiKey } : {}),
          ...(baseUrl ? { "x-mimo-base-url": baseUrl } : {}),
        },
        body: JSON.stringify({
          model: "mimo-v2-flash",
          stream: false,
          max_tokens: 8,
          messages: [{ role: "user", content: "ping" }],
        }),
      });
      const text = await res.text();
      if (res.ok) {
        setTestStatus({ ok: true, message: "Success — your MiMo key is working." });
      } else {
        let msg = `HTTP ${res.status}`;
        try {
          const parsed = JSON.parse(text);
          msg = parsed?.error?.message ?? msg;
        } catch {
          /* keep raw */
        }
        setTestStatus({ ok: false, message: msg });
      }
    } catch (err) {
      setTestStatus({ ok: false, message: (err as Error).message });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <header>
        <div className="inline-flex items-center gap-2 text-sm text-mimo-300">
          <KeyRound className="h-4 w-4" /> Settings
        </div>
        <h1 className="mt-1 text-3xl font-semibold text-white">Connection</h1>
        <p className="mt-2 text-sm text-ink-300">
          Configure your Xiaomi MiMo API key. Stored only in this browser&apos;s{" "}
          <span className="font-mono text-ink-100">localStorage</span> — never sent to any third party.
        </p>
      </header>

      <section className="card mt-6 p-5">
        <label htmlFor="api-key" className="label">
          MiMo API key
        </label>
        <div className="mt-2 flex gap-2">
          <div className="relative flex-1">
            <input
              id="api-key"
              type={reveal ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              autoComplete="off"
              spellCheck={false}
              className="input pr-10 font-mono"
            />
            <button
              type="button"
              onClick={() => setReveal((v) => !v)}
              className="absolute inset-y-0 right-2 inline-flex items-center text-ink-400 hover:text-ink-100"
              aria-label={reveal ? "Hide key" : "Reveal key"}
            >
              {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <p className="mt-2 text-xs text-ink-400">
          Get a key from{" "}
          <a
            className="text-mimo-300 hover:underline"
            href="https://platform.xiaomimimo.com/"
            target="_blank"
            rel="noreferrer"
          >
            platform.xiaomimimo.com
          </a>
          .
        </p>

        <label htmlFor="base-url" className="label mt-5 block">
          Base URL (optional)
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="base-url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder={MIMO_DEFAULT_BASE_URL}
            className="input font-mono"
          />
          <button
            type="button"
            onClick={() => setBaseUrl(MIMO_DEFAULT_BASE_URL)}
            className="btn-ghost"
            title="Reset to default"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-xs text-ink-400">
          Defaults to <span className="font-mono">{MIMO_DEFAULT_BASE_URL}</span>. Override only if you proxy MiMo
          through your own gateway.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button onClick={save} className="btn-primary">
            {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {saved ? "Saved" : "Save"}
          </button>
          <button onClick={test} disabled={!apiKey || testing} className="btn-ghost disabled:opacity-50">
            <ShieldCheck className="h-4 w-4" />
            {testing ? "Testing…" : "Test connection"}
          </button>
          <button onClick={clearAll} className="btn-ghost text-red-300 hover:text-red-200">
            <Trash2 className="h-4 w-4" /> Clear all
          </button>
        </div>

        {testStatus && (
          <div
            className={`mt-4 rounded-lg border px-3 py-2 text-sm ${
              testStatus.ok
                ? "border-emerald-400/30 bg-emerald-500/[0.06] text-emerald-200"
                : "border-red-400/30 bg-red-500/[0.06] text-red-200"
            }`}
          >
            {testStatus.message}
          </div>
        )}
      </section>

      <section className="card mt-4 p-5 text-sm leading-relaxed text-ink-200">
        <h2 className="text-base font-semibold text-white">How your key is handled</h2>
        <ul className="mt-3 space-y-1.5 text-ink-300">
          <li>• Stored in this browser&apos;s <span className="font-mono text-ink-100">localStorage</span> under the <span className="font-mono">mimo-forge:</span> namespace.</li>
          <li>• Sent only to MiMo Forge&apos;s server proxy as the <span className="font-mono">x-mimo-key</span> header.</li>
          <li>• The proxy forwards it to <span className="font-mono">api.xiaomimimo.com</span> as a bearer token; it is never logged or persisted server-side.</li>
          <li>• Clearing your browser data removes the key.</li>
        </ul>
      </section>
    </div>
  );
}
