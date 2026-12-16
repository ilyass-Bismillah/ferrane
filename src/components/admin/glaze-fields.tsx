"use client";

import { PlusIcon, XIcon } from "lucide-react";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { store } from "@/config/store";
import { COLORS } from "@/lib/catalog-filter";
import type { Enums } from "@/lib/database.types";

export type GlazeDraft = {
  /** Stable identity for React while a new glaze has no database id. */
  key: string;
  id: string | null;
  sku: string;
  name: string;
  colorFamily: Enums<"color_family">;
  palette: string[];
  price: string;
  stock: string;
  stockSeen: number;
  isActive: boolean;
};

type Props = {
  glaze: GlazeDraft;
  index: number;
  errors: Record<string, string>;
  onChange: (change: Partial<GlazeDraft>) => void;
  onRemove: () => void;
  onFocus: () => void;
};

export function GlazeFields({ glaze, index, errors, onChange, onRemove, onFocus }: Props) {
  const text = (name: "name" | "sku" | "price" | "stock") => ({
    name: `variants.${index}.${name}`,
    value: glaze[name],
    error: errors[`variants.${index}.${name}`],
    onChange: (event: { target: { value: string } }) => onChange({ [name]: event.target.value }),
  });
  const setColour = (at: number, colour: string) =>
    onChange({ palette: glaze.palette.map((current, i) => (i === at ? colour : current)) });

  return (
    <fieldset onFocus={onFocus} className="space-y-5 border bg-card p-5">
      <legend className="sr-only">{glaze.name || `Glaze ${index + 1}`}</legend>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Glaze name" placeholder="Cobalt" {...text("name")} />
        <TextField label="SKU" placeholder="SQ-CBT" {...text("sku")} />
        <TextField label={`Price per box, ${store.currency}`} inputMode="decimal" {...text("price")} />
        <TextField label="Boxes in stock" inputMode="numeric" {...text("stock")} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`${glaze.key}-family`}>Filed under</FieldLabel>
          <Select value={glaze.colorFamily} onValueChange={(family) => onChange({ colorFamily: family as GlazeDraft["colorFamily"] })}>
            <SelectTrigger id={`${glaze.key}-family`} className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent position="popper">
              {COLORS.map((color) => <SelectItem key={color.value} value={color.value}>{color.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <div className="space-y-2">
          <p className="text-sm font-medium">Colours</p>
          <div className="flex items-center gap-2">
            {glaze.palette.map((colour, at) => (
              <div key={at} className="group/colour relative">
                <input
                  type="color"
                  value={colour}
                  onChange={(event) => setColour(at, event.target.value)}
                  aria-label={`Colour ${at + 1}`}
                  className="block size-11 cursor-pointer rounded-sm border border-input bg-card p-1"
                />
                {glaze.palette.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove colour ${at + 1}`}
                    onClick={() => onChange({ palette: glaze.palette.filter((_, i) => i !== at) })}
                    className="absolute -top-2 -right-2 grid size-5 place-items-center bg-foreground text-background pointer-fine:opacity-0 pointer-fine:group-hover/colour:opacity-100 pointer-fine:focus-visible:opacity-100"
                  >
                    <XIcon className="size-3" />
                  </button>
                )}
              </div>
            ))}
            {glaze.palette.length < 4 && (
              <Button type="button" variant="ghost" size="icon" aria-label="Add a colour" onClick={() => onChange({ palette: [...glaze.palette, "#e9e6dc"] })}>
                <PlusIcon />
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between border-t pt-4">
        <label className="flex items-center gap-3 text-sm">
          <Switch checked={glaze.isActive} onCheckedChange={(isActive) => onChange({ isActive })} />
          On sale
        </label>
        <Button type="button" variant="ghost" onClick={onRemove}>Remove</Button>
      </div>
    </fieldset>
  );
}
