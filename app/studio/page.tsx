import type { Metadata } from "next";
import { ApiKeyGate } from "@/components/ApiKeyGate";
import { Studio } from "./Studio";

export const metadata: Metadata = {
  title: "Studio — Stream reasoning chains from MiMo",
};

export default function StudioPage() {
  return (
    <ApiKeyGate>
      <Studio />
    </ApiKeyGate>
  );
}
