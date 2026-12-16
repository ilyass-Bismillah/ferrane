"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CountrySelect } from "@/components/market/country-select";
import { focusPanel } from "@/lib/focus";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { categoriesIn, COLLECTIONS } from "@/data/collections";

const more = [
  ["/compare", "Compare"], ["/wishlist", "Wishlist"], ["/account", "Account"],
  ["/track", "Track an order"], ["/shipping", "Delivery"], ["/returns", "Returns"], ["/faq", "Help"],
];

export function MobileMenu() {
  const [isOpen, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Menu" className="-ml-2.5 lg:hidden"><MenuIcon className="size-5" /></Button>
      </SheetTrigger>
      <SheetContent side="left" onOpenAutoFocus={focusPanel} className="gap-0 overflow-y-auto">
        <SheetHeader className="px-5 pt-4 pb-2">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Every part of the shop</SheetDescription>
        </SheetHeader>
        <nav aria-label="Menu" className="flex flex-col px-5 pb-8">
          <Link href="/shop" onClick={close} className="display pt-2.5 pb-4 text-2xl">All products</Link>
          {COLLECTIONS.map(({ slug, name }) => (
            <section key={slug} className="py-2.5">
              <Link href={`/shop?collection=${slug}`} onClick={close} className="display block text-2xl">{name}</Link>
              <ul className="mt-2 grid grid-cols-2 gap-x-4">
                {categoriesIn(slug).map((category) => (
                  <li key={category.slug}>
                    <Link href={`/shop?category=${category.slug}`} onClick={close} className="block py-2 text-muted-foreground">{category.name}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div className="mt-5 flex flex-col border-t pt-4">
            {more.map(([href, label]) => (
              <Link key={href} href={href} onClick={close} className="py-2.5 text-base">{label}</Link>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t pt-6">
            <label htmlFor="menu-country" className="text-sm font-medium">Deliver to</label>
            <CountrySelect id="menu-country" />
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
