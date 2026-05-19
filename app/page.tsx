import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Github,
  Image as ImageIcon,
  Layers,
  Library,
  ShieldCheck,
  Sparkles,
  Swords,
  Terminal,
  Zap,
} from "lucide-react";
import { MIMO_MODELS, ACCENT_CLASSES } from "@/lib/models";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ModelStrip />
      <Features />
      <HowItWorks />
      <DemoSnippet />
      <CTA />
    </>
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="bg-dots absolute inset-0 -z-10 opacity-[0.4]" />
      <div className="absolute -top-32 left-1/2 -z-10 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-mimo-500/15 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <a
            href="https://100t.xiaomimimo.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-ink-200 backdrop-blur-sm hover:border-mimo-400/40 hover:text-white"
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-mimo-400 shadow-[0_0_8px_rgba(255,90,31,0.8)]" />
            Built for the Xiaomi MiMo 100T creator program
            <ArrowRight className="h-3 w-3" />
          </a>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            A reasoning-native AI workbench,
            <br />
            <span className="bg-gradient-to-r from-mimo-300 via-mimo-400 to-amber-300 bg-clip-text text-transparent">
              built for Xiaomi MiMo V2.5
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-200 sm:text-lg">
            MiMo Forge is an open-source workbench that streams MiMo's reasoning chains,
            pits <span className="text-white">Flash · Pro · Omni</span> against each other in the model arena, and ships a
            curated prompt library tuned for the 1M-token context window — all with bring-your-own-key.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/studio" className="btn-primary px-5 py-2.5 text-sm">
              <Sparkles className="h-4 w-4" /> Open the Studio
            </Link>
            <a
              href="https://github.com/daffafirmansyah/Mimo-forge"
              target="_blank"
              rel="noreferrer"
              className="btn-ghost px-5 py-2.5 text-sm"
            >
              <Github className="h-4 w-4" /> View source
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-ink-400">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Bring-your-own-key</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">MIT licensed</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">OpenAI-compatible</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">Streaming SSE</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ModelStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {MIMO_MODELS.map((m) => {
          const accent = ACCENT_CLASSES[m.accent];
          const Icon = m.multimodal ? ImageIcon : m.reasoning ? Brain : Zap;
          return (
            <div key={m.id} className={`card card-hover p-5 ring-1 ring-inset ${accent.ring}`}>
              <div className="flex items-start justify-between">
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${accent.bg} ${accent.text}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className={`chip ${accent.chip}`}>{m.id}</span>
              </div>
              <div className="mt-4 text-base font-semibold text-white">{m.name}</div>
              <p className="mt-1 text-sm text-ink-300">{m.tagline}</p>
              <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-ink-400">Context</dt>
                  <dd className="font-mono text-ink-100">{(m.contextWindow / 1024).toLocaleString()}k</dd>
                </div>
                <div>
                  <dt className="text-ink-400">Max output</dt>
                  <dd className="font-mono text-ink-100">{(m.maxOutputTokens / 1024).toFixed(0)}k</dd>
                </div>
                <div>
                  <dt className="text-ink-400">Reasoning</dt>
                  <dd className="text-ink-100">{m.reasoning ? "Yes" : "—"}</dd>
                </div>
                <div>
                  <dt className="text-ink-400">Vision</dt>
                  <dd className="text-ink-100">{m.multimodal ? "Yes" : "—"}</dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const FEATURES = [
  {
    title: "Reasoning Studio",
    body: "Stream MiMo Pro & Omni completions with their full reasoning chain rendered live, separately from the final answer.",
    icon: Brain,
  },
  {
    title: "Model Arena",
    body: "Fire the same prompt at Flash, Pro, and Omni in parallel and compare answers, latency, and token usage side-by-side.",
    icon: Swords,
  },
  {
    title: "Prompt Library",
    body: "Curated prompts tuned for the 1M-token context window — code review, repo onboarding, long-document synthesis, and more.",
    icon: Library,
  },
  {
    title: "Token Meter",
    body: "Track prompt, completion, and reasoning tokens per session so you always know how your MiMo budget is being spent.",
    icon: Layers,
  },
  {
    title: "OpenAI-compatible",
    body: "Talks directly to api.xiaomimimo.com/v1 over the chat completions contract — no SDK, no proxy, no lock-in.",
    icon: Terminal,
  },
  {
    title: "Bring-your-own-key",
    body: "Your MiMo API key lives only in your browser. The server-side proxy never logs requests or persists keys.",
    icon: ShieldCheck,
  },
];

function Features() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Designed around what MiMo does best
        </h2>
        <p className="mt-3 text-ink-300">
          MiMo V2.5 ships a 1M-token Pro tier, a multimodal Omni, and a fast Flash. Forge is the workbench that
          actually exercises all three.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="card card-hover p-5">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-mimo-500/10 text-mimo-300 ring-1 ring-inset ring-mimo-400/30">
              <f.icon className="h-4.5 w-4.5" />
            </div>
            <div className="mt-4 text-base font-semibold text-white">{f.title}</div>
            <p className="mt-1 text-sm leading-relaxed text-ink-300">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Grab a MiMo API key",
      body: "Sign in to platform.xiaomimimo.com and create a key. Apply to the 100T creator program for token credits.",
    },
    {
      n: "02",
      title: "Paste it into Settings",
      body: "Your key is stored only in your browser's localStorage. Server routes proxy requests with it as a header — never logged.",
    },
    {
      n: "03",
      title: "Stream, compare, ship",
      body: "Open the Studio to watch reasoning chains in real time, or the Arena to A/B Flash · Pro · Omni on the same prompt.",
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((s) => (
          <div key={s.n} className="card p-6">
            <div className="font-mono text-xs text-mimo-300">{s.n}</div>
            <div className="mt-2 text-lg font-semibold text-white">{s.title}</div>
            <p className="mt-2 text-sm leading-relaxed text-ink-300">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function DemoSnippet() {
  const code = `// One-line, OpenAI-compatible. No SDK required.
const res = await fetch("https://api.xiaomimimo.com/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": \`Bearer \${process.env.XIAOMI_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "mimo-v2-pro",
    stream: true,
    messages: [
      { role: "system", content: "You are a senior staff engineer." },
      { role: "user", content: "Refactor this React hook for clarity..." }
    ],
  }),
});
// MiMo Pro streams \`reasoning_content\` deltas alongside the final answer.`;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="card overflow-hidden">
        <div className="grid gap-0 md:grid-cols-2">
          <div className="p-6 sm:p-8">
            <div className="label">Under the hood</div>
            <h3 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
              Talks straight to <span className="text-mimo-300">api.xiaomimimo.com</span>
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-300">
              MiMo Forge uses the OpenAI Chat Completions contract that MiMo exposes natively. There is no
              wrapper SDK, no opaque middleware — just typed <span className="font-mono text-ink-100">fetch</span> calls
              and Server-Sent Events for streaming.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-ink-200">
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-mimo-400" />
                Surfaces <span className="font-mono text-mimo-200">reasoning_content</span> deltas separately
                from the final answer.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-mimo-400" />
                Counts <span className="font-mono text-mimo-200">reasoning_tokens</span> against your budget so
                you can size prompts.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-mimo-400" />
                Aborts in-flight streams cleanly when you edit the message or switch models.
              </li>
            </ul>
          </div>
          <div className="border-t border-white/5 bg-black/30 md:border-l md:border-t-0">
            <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed text-ink-100">
{code}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6">
      <div className="card relative overflow-hidden p-8 sm:p-12">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-mimo-500/20 blur-3xl" />
        <div className="relative max-w-2xl">
          <h3 className="text-2xl font-semibold text-white sm:text-3xl">
            Start streaming reasoning in 60 seconds
          </h3>
          <p className="mt-3 text-ink-300">
            Grab a MiMo API key, paste it into Settings, and the Studio is yours. No accounts, no telemetry.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/studio" className="btn-primary px-5 py-2.5">
              <Sparkles className="h-4 w-4" /> Open the Studio
            </Link>
            <Link href="/arena" className="btn-ghost px-5 py-2.5">
              <Swords className="h-4 w-4" /> Try the Arena
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
