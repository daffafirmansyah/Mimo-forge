import clsx from "clsx";
import { ACCENT_CLASSES, getModel } from "@/lib/models";
import { Brain, Image as ImageIcon, Zap } from "lucide-react";

export function ModelBadge({ id, size = "sm" }: { id: string; size?: "sm" | "md" }) {
  const model = getModel(id);
  const accent = ACCENT_CLASSES[model.accent];
  const Icon = model.multimodal ? ImageIcon : model.reasoning ? Brain : Zap;
  return (
    <span
      className={clsx(
        "chip",
        accent.chip,
        size === "md" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-[11px]"
      )}
    >
      <Icon className={clsx(size === "md" ? "h-3.5 w-3.5" : "h-3 w-3")} />
      {model.name}
    </span>
  );
}
