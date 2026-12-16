"use client";

import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { COLORS } from "@/lib/catalog-filter";
import type { Enums } from "@/lib/database.types";
import { CURRENCIES, type Currency } from "@/lib/money";

export type FinishDraft = {
  /** Stable identity for React while a new finish has no database id. */
  key: string;
  id: string | null;
  sku: string;
  name: string;
  colorFamily: Enums<"color_family">;
  swatch: string;
  /** As typed, one address per line. */
  photos: string;
  /** As typed, in whole units of each currency. */
  prices: Record<Currency, string>;
  stock: string;
  stockSeen: number;
  isActive: boolean;
};

type Props = {
  finish: FinishDraft;
  index: number;
  errors: Record<string, string>;
  onChange: (change: Partial<FinishDraft>) => void;
  onRemove: () => void;
  onFocus: () => void;
};

export function FinishFields({ finish, index, errors, onChange, onRemove, onFocus }: Props) {
  const text = (name: "name" | "sku" | "stock") => ({
    name: `variants.${index}.${name}`,
    value: finish[name],
    error: errors[`variants.${index}.${name}`],
    onChange: (event: { target: { value: string } }) => onChange({ [name]: event.target.value }),
  });

  return (
    <fieldset onFocus={onFocus} className="space-y-5 rounded-xl border bg-card p-5">
      <legend className="sr-only">{finish.name || `Finish ${index + 1}`}</legend>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Finish name" placeholder="Ink" {...text("name")} />
        <TextField label="SKU" placeholder="ARC-INK" {...text("sku")} />
      </div>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
        {CURRENCIES.map((currency) => {
          const name = `variants.${index}.prices.${currency}`;
          return (
            <TextField
              key={currency}
              label={`Price, ${currency}`}
              inputMode="decimal"
              name={name}
              value={finish.prices[currency]}
              error={errors[name]}
              onChange={(event: { target: { value: string } }) =>
                onChange({ prices: { ...finish.prices, [currency]: event.target.value } })
              }
            />
          );
        })}
        <TextField label="In stock" inputMode="numeric" {...text("stock")} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`${finish.key}-family`}>Filed under</FieldLabel>
          <Select value={finish.colorFamily} onValueChange={(family) => onChange({ colorFamily: family as FinishDraft["colorFamily"] })}>
            <SelectTrigger id={`${finish.key}-family`} className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent position="popper">
              {COLORS.map((color) => <SelectItem key={color.value} value={color.value}>{color.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${finish.key}-swatch`}>Colour dot</FieldLabel>
          <input
            id={`${finish.key}-swatch`}
            type="color"
            value={finish.swatch}
            onChange={(event) => onChange({ swatch: event.target.value })}
            className="h-11 w-full cursor-pointer rounded-lg border border-input bg-card p-1"
          />
        </Field>
      </div>
      <TextField
        multiline
        label="Photos, one link per line"
        hint="The first one is used in lists. Links from images.unsplash.com or your Supabase Storage."
        name={`variants.${index}.photos`}
        value={finish.photos}
        error={Object.entries(errors).find(([path]) => path.startsWith(`variants.${index}.photos`))?.[1]}
        onChange={(event: { target: { value: string } }) => onChange({ photos: event.target.value })}
      />
      <div className="flex items-center justify-between border-t pt-4">
        <label className="flex items-center gap-3 text-sm">
          <Switch checked={finish.isActive} onCheckedChange={(isActive) => onChange({ isActive })} />
          On sale
        </label>
        <Button type="button" variant="ghost" onClick={onRemove}>Remove</Button>
      </div>
    </fieldset>
  );
}
