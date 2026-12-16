"use client";

import { useId, type ReactNode } from "react";
import { useMarket } from "@/components/market/market-provider";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { categoriesIn, collectionOf, COLLECTIONS } from "@/data/collections";
import { COLORS, PRICE_BANDS, type CatalogFilters, type PriceBand } from "@/lib/catalog-filter";
import { CURRENCY_SYMBOL } from "@/lib/money";
import { cn } from "@/lib/utils";

type Props = { filters: CatalogFilters; onChange: (change: Partial<CatalogFilters>) => void };

/** "50 to 150" becomes "€50 to €150". */
export const bandLabel = (value: PriceBand, symbol: string) =>
  PRICE_BANDS.find((band) => band.value === value)?.label.replace(/\d+/g, (amount) => symbol + amount) ?? "";

/** In the sidebar on wide screens and in a sheet on small ones. */
export function FilterPanel({ filters, onChange }: Props) {
  const { currency } = useMarket().country;
  const id = useId();
  const open = filters.category ? collectionOf(filters.category) : filters.collection;
  // The chosen collection unfolds into its categories.
  const shelves = COLLECTIONS.flatMap(({ slug, name }) => [
    { value: slug, label: name },
    ...(slug === open ? categoriesIn(slug).map((category) => ({ value: category.slug, label: category.name, isNested: true })) : []),
  ]);

  return (
    <div className="divide-y">
      <Group title="Category">
        <Choices
          label="Category"
          value={filters.category ?? filters.collection}
          options={shelves}
          onChange={(slug) => {
            const isCollection = COLLECTIONS.some((collection) => collection.slug === slug);
            onChange({ collection: isCollection ? slug : null, category: isCollection ? null : slug });
          }}
        />
      </Group>
      <Group title="Price">
        <Choices
          label="Price"
          value={filters.price}
          options={PRICE_BANDS.map(({ value }) => ({ value, label: bandLabel(value, CURRENCY_SYMBOL[currency]) }))}
          onChange={(price) => onChange({ price: price as PriceBand | null })}
        />
      </Group>
      <Group title="Colour">
        <div role="group" aria-label="Colour" className="flex flex-wrap gap-2.5">
          {COLORS.map((color) => {
            const isActive = filters.color === color.value;
            return (
              <button
                key={color.value}
                type="button"
                aria-pressed={isActive}
                aria-label={color.label}
                title={color.label}
                onClick={() => onChange({ color: isActive ? null : color.value })}
                style={{ backgroundColor: color.swatch }}
                className={cn(
                  "size-9 rounded-full border border-foreground/15 outline-2 outline-offset-2 transition-[outline-color] focus-visible:outline-ring",
                  isActive ? "outline-foreground" : "outline-transparent hover:outline-input",
                )}
              />
            );
          })}
        </div>
      </Group>
      <Group title="Availability">
        <label htmlFor={`${id}-stock`} className="flex cursor-pointer items-center gap-3 py-1.5">
          <Checkbox id={`${id}-stock`} checked={filters.inStock} onCheckedChange={(checked) => onChange({ inStock: checked === true })} />
          In stock only
        </label>
      </Group>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 py-6 first:pt-0">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

type Choice = { value: string; label: string; isNested?: boolean };
type ChoicesProps = {
  label: string;
  value: string | null;
  options: Choice[];
  onChange: (value: string | null) => void;
};

function Choices({ label, value, options, onChange }: ChoicesProps) {
  const id = useId();
  return (
    <RadioGroup aria-label={label} value={value ?? "all"} onValueChange={(next) => onChange(next === "all" ? null : next)} className="gap-0">
      {[{ value: "all", label: "All" } as Choice, ...options].map((option) => (
        <label key={option.value} htmlFor={`${id}-${option.value}`} className={cn("flex cursor-pointer items-center gap-3 py-1.5", option.isNested && "pl-7")}>
          <RadioGroupItem id={`${id}-${option.value}`} value={option.value} />
          {option.label}
        </label>
      ))}
    </RadioGroup>
  );
}
