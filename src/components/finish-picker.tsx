"use client";

import { useId } from "react";
import type { Variant } from "@/data/catalog";
import { cn } from "@/lib/utils";

type Props = {
  variants: Pick<Variant, "sku" | "name" | "swatch" | "stock">[];
  value: string;
  onChange: (sku: string) => void;
  className?: string;
};

/** Renders nothing when there is nothing to choose. Native radios underneath, so arrow keys and screen readers work for free. */
export function FinishPicker({ variants, value, onChange, className }: Props) {
  const name = useId();
  if (variants.length < 2) return null;
  return (
    <fieldset className={className}>
      <legend className="sr-only">Finish</legend>
      <div className="flex flex-wrap gap-3">
        {variants.map((variant) => {
          const soldOut = variant.stock === 0;
          return (
            <label
              key={variant.sku}
              title={soldOut ? `${variant.name} (sold out)` : variant.name}
              className={cn(
                "relative block size-10 cursor-pointer rounded-full outline-2 outline-offset-3 outline-transparent transition-[outline-color]",
                "hover:outline-current/40 has-checked:outline-current has-focus-visible:ring-3 has-focus-visible:ring-ring has-focus-visible:ring-offset-2",
              )}
            >
              <input
                type="radio"
                name={name}
                value={variant.sku}
                checked={variant.sku === value}
                onChange={() => onChange(variant.sku)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn("block size-full rounded-full border border-black/15", soldOut && "opacity-40")}
                style={{ backgroundColor: variant.swatch }}
              />
              {soldOut && <span aria-hidden className="absolute top-1/2 left-1/2 h-0.5 w-12 -translate-1/2 -rotate-45 rounded-full bg-current" />}
              <span className="sr-only">{variant.name}{soldOut ? ", sold out" : ""}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
