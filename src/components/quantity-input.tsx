"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  value: number;
  onChange: (value: number) => void;
  max: number;
  label: string;
  size?: "sm" | "md";
};

export function QuantityInput({ value, onChange, max, label, size = "md" }: Props) {
  // Holds what is being typed, so the field can be empty for a moment.
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (next: number) => Math.min(Math.max(next, 1), Math.max(max, 1));

  function commit() {
    if (draft === null) return;
    const typed = Number.parseInt(draft, 10);
    if (Number.isFinite(typed)) onChange(clamp(typed));
    setDraft(null);
  }

  const button = cn(
    "grid place-items-center transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-35",
    size === "sm" ? "size-9" : "size-12",
  );

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center overflow-hidden rounded-lg border border-input bg-card focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/40"
    >
      <button type="button" className={button} disabled={value <= 1} onClick={() => onChange(clamp(value - 1))} aria-label="One less">
        <MinusIcon className="size-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        aria-label={label}
        value={draft ?? value}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          }
        }}
        className={cn("text-center font-medium tabular-nums outline-none", size === "sm" ? "w-9 text-sm" : "w-14")}
      />
      <button type="button" className={button} disabled={value >= max} onClick={() => onChange(clamp(value + 1))} aria-label="One more">
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}
