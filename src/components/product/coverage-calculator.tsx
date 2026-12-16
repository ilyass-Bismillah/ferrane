"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CUT_ALLOWANCES, boxesForArea } from "@/lib/coverage";
import { boxes, formatArea } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  boxM2: number;
  /** Herringbone and cut shapes waste more at the edges. */
  defaultAllowance: (typeof CUT_ALLOWANCES)[number];
  maxBoxes: number;
  onBoxes: (count: number) => void;
};

const toMetres = (value: string) => {
  const metres = Number(value.replace(",", "."));
  return Number.isFinite(metres) && metres > 0 ? Math.min(metres, 100) : 0;
};

export function CoverageCalculator({ boxM2, defaultAllowance, maxBoxes, onBoxes }: Props) {
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [allowance, setAllowance] = useState<number>(defaultAllowance);

  const area = toMetres(width) * toMetres(height);
  const needed = boxesForArea(area, allowance, boxM2);

  /** Any change to the wall is applied to the order quantity straight away. */
  function update(next: { width?: string; height?: string; allowance?: number }) {
    const w = next.width ?? width;
    const h = next.height ?? height;
    const a = next.allowance ?? allowance;
    setWidth(w);
    setHeight(h);
    setAllowance(a);
    const count = boxesForArea(toMetres(w) * toMetres(h), a, boxM2);
    if (count > 0) onBoxes(Math.min(count, maxBoxes));
  }

  return (
    <fieldset className="border bg-card p-5">
      <legend className="-ml-1 px-1 font-semibold">How big is the surface?</legend>
      <div className="flex items-end gap-3">
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="wall-width" className="text-muted-foreground">Width, m</Label>
          <Input id="wall-width" inputMode="decimal" autoComplete="off" placeholder="3.2" value={width} maxLength={6} onChange={(event) => update({ width: event.target.value })} />
        </div>
        <span aria-hidden className="pb-3 text-muted-foreground">×</span>
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="wall-height" className="text-muted-foreground">Height, m</Label>
          <Input id="wall-height" inputMode="decimal" autoComplete="off" placeholder="1.5" value={height} maxLength={6} onChange={(event) => update({ height: event.target.value })} />
        </div>
      </div>

      <div role="radiogroup" aria-label="Extra for cuts" className="mt-4 flex items-center gap-1">
        <span className="mr-auto text-sm text-muted-foreground">Extra for cuts</span>
        {CUT_ALLOWANCES.map((percent) => (
          <label
            key={percent}
            className={cn(
              "cursor-pointer rounded-sm border px-3 py-2 text-sm tabular-nums transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              percent === allowance ? "border-foreground bg-foreground text-background" : "border-transparent hover:bg-muted",
            )}
          >
            <input
              type="radio"
              name="cut-allowance"
              className="sr-only"
              checked={percent === allowance}
              onChange={() => update({ allowance: percent })}
            />
            {percent === 0 ? "None" : `${percent}%`}
          </label>
        ))}
      </div>

      <p role="status" className="mt-4 border-t pt-4 text-sm">
        {needed > 0 ? (
          <>
            {formatArea(area)}
            {allowance > 0 && ` plus ${allowance}%`} takes <strong>{boxes(needed)}</strong>.
            {needed > maxBoxes && (
              <span className="block pt-1 text-destructive">Only {boxes(maxBoxes)} available.</span>
            )}
          </>
        ) : (
          <span className="text-muted-foreground">One box covers {formatArea(boxM2)}.</span>
        )}
      </p>
    </fieldset>
  );
}
