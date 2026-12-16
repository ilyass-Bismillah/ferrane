"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMarket } from "@/components/market/market-provider";
import { Reviews } from "@/components/product/reviews";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DeliveryTable } from "@/components/market/delivery-table";
import { store } from "@/config/store";
import type { Product, Variant } from "@/lib/types";
import { useReviews } from "@/stores/lists";

export function ProductTabs({ product, variant }: { product: Product; variant: Variant }) {
  const [tab, setTab] = useState("specs");
  const { country } = useMarket();
  const { reviews } = useReviews(product.slug);
  const box = product.has_plug ? product.in_box.map((item) => item.replace("your country", country.name)) : product.in_box;

  // "#reviews" links, from this page or another one, open that tab.
  useEffect(() => {
    const open = () => window.location.hash === "#reviews" && setTab("reviews");
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  const tabs = [
    { value: "specs", label: "Specs" },
    { value: "box", label: "In the box" },
    { value: "delivery", label: "Delivery and returns" },
    { value: "reviews", label: `Reviews (${reviews.length})` },
  ];

  return (
    <Tabs id="reviews" value={tab} onValueChange={setTab} className="mt-20 scroll-mt-24 gap-10">
      <div className="-mx-5 overflow-x-auto border-b px-5 md:mx-0 md:px-0">
        <TabsList variant="line" className="gap-6 p-0 group-data-horizontal/tabs:h-12">
          {tabs.map(({ value, label }) => (
            <TabsTrigger key={value} value={value} className="flex-none px-0 text-base group-data-horizontal/tabs:after:bottom-0">{label}</TabsTrigger>
          ))}
        </TabsList>
      </div>

      <TabsContent value="specs">
        <dl className="grid gap-x-16 text-base md:grid-cols-2">
          {[...product.specs, { label: "SKU", value: variant.sku }].map((spec) => (
            <div key={spec.label} className="flex justify-between gap-6 border-b py-3.5">
              <dt className="text-muted-foreground">{spec.label}</dt>
              <dd className="text-right font-medium">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </TabsContent>

      <TabsContent value="box">
        <ul className="max-w-xl divide-y text-base">
          {box.map((item) => <li key={item} className="py-3.5 first:pt-0">{item}</li>)}
        </ul>
        {product.has_plug && <p className="mt-4 text-muted-foreground">The plug is type {country.plug}, for {country.name}.</p>}
      </TabsContent>

      <TabsContent value="delivery" className="grid grid-cols-1 gap-10 text-base lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <DeliveryTable />
        <div className="space-y-3 leading-relaxed">
          <h3 className="font-semibold">Returns</h3>
          <p className="text-muted-foreground">
            You have {store.returnDays} days from delivery to send it back, also when you have opened it. Include everything that was in the box.
          </p>
          <Link href="/returns" className="inline-block py-1 underline underline-offset-4">How to return something</Link>
        </div>
      </TabsContent>

      <TabsContent value="reviews"><Reviews slug={product.slug} name={product.name} /></TabsContent>
    </Tabs>
  );
}
