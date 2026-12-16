"use client";

import { ArrowRightIcon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Price } from "@/components/market/price";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CATEGORIES } from "@/data/collections";
import { filterCatalog, NO_FILTERS } from "@/lib/catalog-filter";
import { lowestPrices } from "@/lib/money";
import { useCatalog } from "@/stores/catalog";
import { searchPanel } from "@/stores/panels";

export function SearchButton() {
  return (
    <Button
      variant="ghost"
      onClick={() => searchPanel.set(true)}
      className="px-2.5 lg:h-11 lg:w-full lg:justify-start lg:rounded-full lg:bg-muted lg:px-4 lg:text-muted-foreground"
      aria-label="Search"
    >
      <SearchIcon className="size-5 lg:size-4" />
      <span className="max-lg:hidden">Headphones, USB-C, 65 W</span>
      <kbd className="ml-auto font-sans text-xs max-lg:hidden">Ctrl K</kbd>
    </Button>
  );
}

const pages = [
  ["/track", "Track an order"], ["/shipping", "Delivery times and costs"], ["/returns", "Returns and warranty"], ["/faq", "Help"],
];

export function SearchDialog() {
  const isOpen = searchPanel.useOpen();
  const router = useRouter();
  const products = useCatalog();
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      searchPanel.set(true);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // The same search as the shop page, so both always agree.
  const results = filterCatalog(products, { ...NO_FILTERS, query }, "USD").slice(0, 6);

  function go(href: string) {
    searchPanel.set(false);
    setQuery("");
    router.push(href);
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => searchPanel.set(open)}>
      <DialogContent className="top-[12svh] translate-y-0 gap-0 p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">Find products, categories and help pages</DialogDescription>
        <Command shouldFilter={false} loop>
          <CommandInput value={query} onValueChange={setQuery} maxLength={60} placeholder="Headphones, USB-C, 65 W" />
          <CommandList>
            <CommandEmpty>Nothing matches that. Try a shorter word.</CommandEmpty>
            {results.length > 0 && (
              <CommandGroup heading="Products">
                {results.map((product) => (
                  <CommandItem key={product.id} value={product.id} onSelect={() => go(`/shop/${product.slug}`)}>
                    <span className="relative aspect-4/3 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                      <ProductImage photo={product.variants[0].photos[0]} sizes="56px" alt="" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{product.name}</span>
                      <span className="block truncate text-muted-foreground">{product.summary}</span>
                    </span>
                    <Price prices={lowestPrices(product.variants.map((variant) => variant.prices))} />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {query.trim() ? (
              results.length > 0 && (
                <CommandGroup>
                  <CommandItem value="all" onSelect={() => go(`/shop?q=${encodeURIComponent(query.trim())}`)}>
                    <ArrowRightIcon /> See every result
                  </CommandItem>
                </CommandGroup>
              )
            ) : (
              <>
                <CommandGroup heading="Categories">
                  {CATEGORIES.map(({ slug, name, description }) => (
                    <CommandItem key={slug} value={slug} onSelect={() => go(`/shop?category=${slug}`)}>
                      {name} <span className="text-muted-foreground">{description}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandGroup heading="Help">
                  {pages.map(([href, label]) => <CommandItem key={href} value={href} onSelect={() => go(href)}>{label}</CommandItem>)}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
