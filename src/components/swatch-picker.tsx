"use client";

import { useId } from "react";
import { TileImage } from "@/components/tile-image";
import type { TilePattern } from "@/lib/tiles/render";
import { cn } from "@/lib/utils";

export type SwatchOption = {
  value: string;
  label: string;
  pattern: TilePattern;
  palette: readonly string[];
  soldOut?: boolean;
};

type Props = {
  legend: string;
  options: SwatchOption[];
  value: string;
  onChange: (value: string) => void;
  /** `fill` spreads up to six options across the available width. */
  size?: "md" | "lg" | "fill";
};

/** Native radios underneath, so arrow keys and screen readers work for free. */
export function SwatchPicker({ legend, options, value, onChange, size = "md" }: Props) {
  const name = useId();
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className={size === "fill" ? "grid grid-cols-6 gap-2" : "flex flex-wrap gap-2"}>
        {options.map((option) => (
          <label
            key={option.value}
            title={option.soldOut ? `${option.label} (sold out)` : option.label}
            className={cn(
              "relative block cursor-pointer overflow-hidden outline-2 outline-offset-2 outline-transparent transition-[outline-color]",
              "hover:outline-input has-checked:outline-foreground has-focus-visible:outline-ring",
              size === "lg" && "size-14",
              size === "md" && "size-11",
              size === "fill" && "aspect-square",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <TileImage pattern={option.pattern} palette={option.palette} view="thumb" alt="" loading="eager" />
            <span className="sr-only">
              {option.label}
              {option.soldOut ? ", sold out" : ""}
            </span>
            {option.soldOut && (
              <span
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(to_top_right,transparent_calc(50%-1.5px),var(--background)_calc(50%-1.5px)_calc(50%+1.5px),transparent_calc(50%+1.5px))]"
              />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
