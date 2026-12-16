"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Tables } from "@/lib/database.types";
import { COLORS, SORTS, type CatalogFilters } from "@/lib/catalog-filter";
import { cn } from "@/lib/utils";

type Props = {
  collections: Tables<"collections">[];
  filters: CatalogFilters;
  /** The product grid, rendered on the server. */
  children: ReactNode;
};

/** Filters live in the URL, so a filtered view can be shared or bookmarked. */
export function CatalogToolbar({ collections, filters, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.query);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function apply(change: Partial<CatalogFilters>) {
    clearTimeout(timer.current);
    const next = { ...filters, query, ...change };
    const params = new URLSearchParams();
    if (next.query.trim()) params.set("q", next.query.trim());
    if (next.collection) params.set("collection", next.collection);
    if (next.color) params.set("color", next.color);
    if (next.sort !== "featured") params.set("sort", next.sort);
    const search = params.toString();
    startTransition(() => router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }));
  }

  function search(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => apply({ query: value }), 250);
  }

  const isFiltered = Boolean(query || filters.collection || filters.color);
  const tabs = [{ slug: null, name: "All" }, ...collections];

  return (
    <>
      <div className="flex flex-col gap-5 border-y py-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div role="group" aria-label="Collection" className="-ml-3 flex flex-wrap">
            {tabs.map((tab) => {
              const active = filters.collection === tab.slug;
              return (
                <button
                  key={tab.slug ?? "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => apply({ collection: tab.slug })}
                  className={cn(
                    "px-3 py-2.5 underline-offset-8 hover:text-foreground",
                    active ? "font-semibold underline decoration-2" : "text-muted-foreground",
                  )}
                >
                  {tab.name}
                </button>
              );
            })}
          </div>
          <Select value={filters.sort} onValueChange={(sort) => apply({ sort: sort as CatalogFilters["sort"] })}>
            <SelectTrigger aria-label="Sort by" className="min-w-48"><SelectValue /></SelectTrigger>
            <SelectContent position="popper" align="end">
              {SORTS.map((sort) => <SelectItem key={sort.value} value={sort.value}>{sort.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="relative w-full sm:w-72">
            <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search products"
              placeholder="USB-C, keyboard, 65 W"
              value={query}
              maxLength={60}
              onChange={(event) => search(event.target.value)}
              className="pl-9"
            />
          </div>
          <div role="group" aria-label="Colour" className="flex gap-2">
            {COLORS.map((color) => {
              const active = filters.color === color.value;
              return (
                <button
                  key={color.value}
                  type="button"
                  aria-pressed={active}
                  aria-label={color.label}
                  title={color.label}
                  onClick={() => apply({ color: active ? null : color.value })}
                  style={{ backgroundColor: color.swatch }}
                  className={cn(
                    "size-9 rounded-full border border-foreground/15 outline-2 outline-offset-2 transition-[outline-color] focus-visible:outline-ring",
                    active ? "outline-foreground" : "outline-transparent hover:outline-input",
                  )}
                />
              );
            })}
          </div>
          {isFiltered && (
            <Button
              variant="ghost"
              className="max-sm:-ml-4"
              onClick={() => {
                setQuery("");
                apply({ query: "", collection: null, color: null });
              }}
            >
              <XIcon /> Clear filters
            </Button>
          )}
        </div>
      </div>
      <div aria-busy={isPending} className={cn("transition-opacity duration-200", isPending && "opacity-50")}>
        {children}
      </div>
    </>
  );
}
