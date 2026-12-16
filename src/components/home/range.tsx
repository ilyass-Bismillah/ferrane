"use client";

import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { collectionOf, COLLECTIONS } from "@/data/collections";
import { useCatalog } from "@/stores/catalog";

const SHOWN = 6;

/** The shelves, one tab per collection. */
export function Range() {
  const products = useCatalog();
  return (
    <section>
      <Tabs defaultValue={COLLECTIONS[0].slug} className="gap-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <h2 className="display text-4xl sm:text-5xl">The whole range</h2>
          <TabsList className="group-data-horizontal/tabs:h-11">
            {COLLECTIONS.map(({ slug, name }) => <TabsTrigger key={slug} value={slug} className="px-5 text-base">{name}</TabsTrigger>)}
          </TabsList>
        </div>
        {COLLECTIONS.map(({ slug, name }) => {
          const items = products.filter((product) => collectionOf(product.category) === slug);
          return (
            <TabsContent key={slug} value={slug} className="space-y-10 text-base">
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {items.slice(0, SHOWN).map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
              {items.length > SHOWN && (
                <Button variant="outline" size="lg" asChild>
                  <Link href={`/shop?collection=${slug}`}>All {items.length} in {name.toLowerCase()}</Link>
                </Button>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </section>
  );
}
