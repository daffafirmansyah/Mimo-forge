import Link from "next/link";
import { Github, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-ink-950/40">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="text-sm font-semibold text-white">MiMo Forge</div>
            <p className="mt-2 text-sm leading-relaxed text-ink-300">
              An open-source reasoning-native workbench, built for Xiaomi MiMo V2.5.
            </p>
          </div>

          <div>
            <div className="label">Product</div>
            <ul className="mt-3 space-y-2 text-sm text-ink-200">
              <li><Link href="/studio" className="hover:text-white">Reasoning Studio</Link></li>
              <li><Link href="/arena" className="hover:text-white">Model Arena</Link></li>
              <li><Link href="/prompts" className="hover:text-white">Prompt Library</Link></li>
              <li><Link href="/settings" className="hover:text-white">Settings</Link></li>
            </ul>
          </div>

          <div>
            <div className="label">Xiaomi MiMo</div>
            <ul className="mt-3 space-y-2 text-sm text-ink-200">
              <li>
                <a className="inline-flex items-center gap-1 hover:text-white" href="https://mimo.xiaomi.com/" target="_blank" rel="noreferrer">
                  MiMo Home <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a className="inline-flex items-center gap-1 hover:text-white" href="https://platform.xiaomimimo.com/" target="_blank" rel="noreferrer">
                  Open Platform <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a className="inline-flex items-center gap-1 hover:text-white" href="https://platform.xiaomimimo.com/docs/api/chat/openai-api" target="_blank" rel="noreferrer">
                  API Docs <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a className="inline-flex items-center gap-1 hover:text-white" href="https://100t.xiaomimimo.com/" target="_blank" rel="noreferrer">
                  100T Creator Program <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="label">Project</div>
            <ul className="mt-3 space-y-2 text-sm text-ink-200">
              <li>
                <a className="inline-flex items-center gap-1 hover:text-white" href="https://github.com/daffafirmansyah/Mimo-forge" target="_blank" rel="noreferrer">
                  <Github className="h-3.5 w-3.5" /> Source
                </a>
              </li>
              <li>MIT licensed</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/5 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center">
          <div>
            © {new Date().getFullYear()} MiMo Forge. Not affiliated with Xiaomi. Bring your own key.
          </div>
          <div className="inline-flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            Powered by Xiaomi MiMo V2.5
          </div>
        </div>
      </div>
    </footer>
  );
}
