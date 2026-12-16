"use client";

import { useId, type ReactNode } from "react";
import { RadioGroupItem } from "@/components/ui/radio-group";

type Props = { value: string; title: string; children?: ReactNode; aside?: ReactNode };

/** One large option in a RadioGroup. */
export function Choice({ value, title, children, aside }: Props) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors hover:border-input has-data-checked:border-foreground has-data-checked:ring-1 has-data-checked:ring-foreground"
    >
      <RadioGroupItem id={id} value={value} className="mt-1" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {children && <span className="block text-sm text-muted-foreground">{children}</span>}
      </span>
      {aside && <span className="shrink-0 font-medium">{aside}</span>}
    </label>
  );
}
