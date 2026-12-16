import type { Metadata } from "next";
import Link from "next/link";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { store } from "@/config/store";
import { COUNTRIES } from "@/data/countries";
import { PRODUCTS } from "@/data/products";

export const metadata: Metadata = { title: "About", description: `What ${store.name} sells, and what it leaves out.` };

const photo = PRODUCTS.find(({ slug }) => slug === "arc-studio")?.variants[0].photos[0] ?? PRODUCTS[0].variants[0].photos[0];

export default function Page() {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-6">
          <h1 className="display text-5xl sm:text-6xl">{PRODUCTS.length} products. That is the whole shop.</h1>
          <div className="max-w-prose space-y-4 text-lg text-muted-foreground">
            <p>
              {store.name} sells things for listening, working and charging. One or two good choices of each, so you can compare them in a minute.
            </p>
            <p>
              Every price is set for your currency, and everything with a plug comes with yours, in {COUNTRIES.length} countries.
            </p>
          </div>
          <Button asChild size="lg"><Link href="/shop">See them all</Link></Button>
        </div>
        <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-muted">
          <ProductImage photo={photo} alt="" sizes="(min-width: 1024px) 50vw, 100vw" loading="eager" />
        </div>
      </div>
      {store.isDemo && (
        <section className="mt-20 max-w-prose space-y-3 border-t pt-8">
          <h2 className="display text-2xl">This is a portfolio project</h2>
          <p className="text-muted-foreground">
            The brand, the products and the sample reviews are invented. Your cart, profile and orders are real data, saved in your own browser and nowhere else.
          </p>
        </section>
      )}
    </div>
  );
}
