import type { Metadata } from "next";
import { ApiKeyGate } from "@/components/ApiKeyGate";
import { Arena } from "./Arena";

export const metadata: Metadata = {
  title: "Arena — Compare MiMo Flash, Pro, and Omni side-by-side",
};

export default function ArenaPage() {
  return (
    <ApiKeyGate>
      <Arena />
    </ApiKeyGate>
  );
}
