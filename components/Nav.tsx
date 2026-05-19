"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Github, Sparkles } from "lucide-react";
import clsx from "clsx";

const LINKS = [
  { href: "/studio", label: "Studio" },
  { href: "/arena", label: "Arena" },
  { href: "/prompts", label: "Prompts" },
  { href: "/settings", label: "Settings" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/70 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2">
          <span className="relative inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-mimo-400 to-mimo-600 shadow-[0_4px_16px_rgba(255,90,31,0.45)]">
            <Sparkles className="h-4 w-4 text-white" strokeWidth={2.4} />
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">
            MiMo<span className="text-mimo-300">·</span>Forge
          </span>
          <span className="chip ml-2 hidden bg-white/[0.04] text-[10px] uppercase tracking-wider text-ink-300 ring-1 ring-inset ring-white/10 sm:inline-flex">
            for Xiaomi MiMo V2.5
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname?.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className={clsx(
                  "rounded-md px-3 py-1.5 text-sm transition-colors",
                  active
                    ? "bg-white/[0.06] text-white"
                    : "text-ink-300 hover:bg-white/[0.04] hover:text-white"
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="https://github.com/daffafirmansyah/Mimo-forge"
            target="_blank"
            rel="noreferrer"
            className="btn-ghost hidden sm:inline-flex"
            aria-label="GitHub repository"
          >
            <Github className="h-4 w-4" />
            <span className="hidden lg:inline">Star on GitHub</span>
          </a>
          <Link href="/studio" className="btn-primary">
            Open Studio
          </Link>
        </div>
      </div>

      {/* Mobile nav row */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-white/5 px-4 py-2 md:hidden">
        {LINKS.map((l) => {
          const active = pathname === l.href || pathname?.startsWith(l.href + "/");
          return (
            <Link
              key={l.href}
              href={l.href}
              className={clsx(
                "rounded-md px-3 py-1.5 text-sm whitespace-nowrap",
                active ? "bg-white/[0.06] text-white" : "text-ink-300"
              )}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
