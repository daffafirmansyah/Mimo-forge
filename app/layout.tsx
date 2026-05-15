import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "MiMo Forge — Reasoning-native AI workbench for Xiaomi MiMo V2.5",
    template: "%s · MiMo Forge",
  },
  description:
    "Open-source workbench built specifically for Xiaomi MiMo V2.5. Stream reasoning chains, compare Flash / Pro / Omni side-by-side, and run a curated prompt library — all with bring-your-own-key.",
  keywords: [
    "Xiaomi MiMo",
    "MiMo V2.5",
    "MiMo V2 Pro",
    "MiMo V2 Omni",
    "AI workbench",
    "reasoning model",
    "OpenAI compatible",
    "AI playground",
  ],
  authors: [{ name: "MiMo Forge Contributors" }],
  openGraph: {
    title: "MiMo Forge — Reasoning-native AI workbench for Xiaomi MiMo V2.5",
    description:
      "Open-source workbench built specifically for Xiaomi MiMo V2.5. Reasoning streams, model arena, prompt library.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
