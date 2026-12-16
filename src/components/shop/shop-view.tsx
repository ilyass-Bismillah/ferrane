"use client";

import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { useMarket } from "@/components/market/market-provider";
import { ProductCard } from "@/components/product-card";
import { bandLabel, FilterPanel } from "@/components/shop/filter-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { CATEGORIES, COLLECTIONS } from "@/data/collections";
import { COLORS, filterCatalog, filterHref, NO_FILTERS, parseFilters, SORTS, type CatalogFilters } from "@/lib/catalog-filter";
import { count } from "@/lib/format";
import { CURRENCY_SYMBOL } from "@/lib/money";
import { useCatalog } from "@/stores/catalog";

/** Filters live in the URL, so a filtered view can be shared or bookmarked. */
export function Shop() {
  const router = useRouter();
  const filters = parseFilters(useSearchParams());
  return <ShopView filters={filters} onFilters={(next) => router.replace(filterHref(next), { scroll: false })} />;
}

/** Prerendered stand-in with every product, shown until the URL is known. */
export function ShopFallback() {
  return <ShopView filters={NO_FILTERS} onFilters={() => {}} />;
}

type Props = { filters: CatalogFilters; onFilters: (filters: CatalogFilters) => void };

function ShopView({ filters, onFilters }: Props) {
  const { currency } = useMarket().country;
  const results = filterCatalog(useCatalog(), filters, currency);
  const shelf = CATEGORIES.find(({ slug }) => slug === filters.category) ?? COLLECTIONS.find(({ slug }) => slug === filters.collection);
  const change = (next: Partial<CatalogFilters>) => onFilters({ ...filters, ...next });

  const chips: { label: string; off: Partial<CatalogFilters> }[] = [
    ...(filters.query ? [{ label: `“${filters.query}”`, off: { query: "" } }] : []),
    ...(shelf ? [{ label: shelf.name, off: { collection: null, category: null } }] : []),
    ...(filters.price ? [{ label: bandLabel(filters.price, CURRENCY_SYMBOL[currency]), off: { price: null } }] : []),
    ...(filters.color ? [{ label: COLORS.find(({ value }) => value === filters.color)?.label ?? "", off: { color: null } }] : []),
    ...(filters.inStock ? [{ label: "In stock", off: { inStock: false } }] : []),
  ];

  return (
    <>
      <div className="mb-10 space-y-3">
        <h1 className="display text-4xl sm:text-5xl">{shelf?.name ?? "All products"}</h1>
        <p className="text-lg text-muted-foreground">{shelf?.description ?? "Audio, desk and power, with the plug your country uses."}</p>
      </div>

      <div className="grid grid-cols-1 gap-x-12 lg:grid-cols-[14rem_1fr]">
        <aside aria-label="Filters" className="max-lg:hidden">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto p-1 -m-1 [scrollbar-width:thin]"><FilterPanel filters={filters} onChange={change} /></div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <SearchField value={filters.query} onSearch={(query) => change({ query })} />
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <SlidersHorizontalIcon /> Filters{chips.length > 0 && ` (${chips.length})`}
                </Button>
              </SheetTrigger>
              <SheetContent className="gap-0 overflow-y-auto">
                <SheetHeader className="px-5 py-4">
                  <SheetTitle className="display text-xl">Filters</SheetTitle>
                  <SheetDescription className="sr-only">Narrow down the products</SheetDescription>
                </SheetHeader>
                <div className="flex-1 px-5"><FilterPanel filters={filters} onChange={change} /></div>
                <SheetFooter className="sticky bottom-0 border-t bg-background p-5">
                  <SheetClose asChild><Button size="lg">Show {count(results.length, "product")}</Button></SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>
            <Select value={filters.sort} onValueChange={(sort) => change({ sort: sort as CatalogFilters["sort"] })}>
              <SelectTrigger aria-label="Sort by" className="ml-auto min-w-40 sm:min-w-48"><SelectValue /></SelectTrigger>
              <SelectContent position="popper" align="end">
                {SORTS.map((sort) => <SelectItem key={sort.value} value={sort.value}>{sort.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="flex min-h-9 flex-wrap items-center gap-2 py-5 text-sm">
            <p role="status" className="mr-2 text-muted-foreground">{count(results.length, "product")}</p>
            {chips.map(({ label, off }) => (
              <Button key={label} variant="secondary" size="sm" onClick={() => change(off)} aria-label={`Remove filter ${label}`}>
                {label} <XIcon />
              </Button>
            ))}
            {chips.length > 1 && <Button variant="link" size="sm" onClick={() => onFilters({ ...NO_FILTERS, sort: filters.sort })}>Clear all</Button>}
          </div>

          {results.length > 0 ? (
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((product, index) => <ProductCard key={product.id} product={product} eager={index < 3} />)}
            </div>
          ) : (
            <EmptyState
              title="Nothing matches that"
              action={<Button onClick={() => onFilters(NO_FILTERS)}>Show everything</Button>}
            >
              Remove a filter, or try a shorter word.
            </EmptyState>
          )}
        </div>
      </div>
    </>
  );
}

/** Searches a moment after typing stops. */
function SearchField({ value, onSearch }: { value: string; onSearch: (query: string) => void }) {
  const [draft, setDraft] = useState(value);
  const [seen, setSeen] = useState(value);
  const [sent, setSent] = useState(value);
  // The URL changed from elsewhere: a link, a chip or the back button.
  if (value !== seen) {
    setSeen(value);
    if (value !== sent) {
      setDraft(value);
      setSent(value);
    }
  }

  useEffect(() => {
    const query = draft.trim();
    if (query === sent) return;
    const timer = setTimeout(() => {
      setSent(query);
      onSearch(query);
    }, 250);
    return () => clearTimeout(timer);
  }, [draft, sent, onSearch]);

  return (
    <div className="relative w-full sm:w-72">
      <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label="Search products"
        placeholder="USB-C, keyboard, 65 W"
        value={draft}
        maxLength={60}
        onChange={(event) => setDraft(event.target.value)}
        className="pl-9"
      />
    </div>
  );
}
