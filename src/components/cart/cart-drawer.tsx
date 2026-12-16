"use client";

import { ShoppingBagIcon } from "lucide-react";
import Link from "next/link";
import { CartLines } from "@/components/cart/cart-lines";
import { FreeDeliveryMeter } from "@/components/cart/free-delivery-meter";
import { focusPanel } from "@/lib/focus";
import { Button } from "@/components/ui/button";
import {
  Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { useMarket } from "@/components/market/market-provider";
import { count as countOf } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { useCart } from "@/components/cart/use-cart";
import { cartPanel } from "@/stores/panels";

export function CartDrawer() {
  const { count, subtotal, hasProblem } = useCart();
  const { country } = useMarket();
  const isOpen = cartPanel.useOpen();
  const close = () => cartPanel.set(false);

  return (
    <Sheet open={isOpen} onOpenChange={cartPanel.set}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="px-2.5" aria-label={`Cart, ${countOf(count, "item")}`}>
          <ShoppingBagIcon className="size-5" />
          <span className="min-w-4 text-left tabular-nums">{count}</span>
        </Button>
      </SheetTrigger>
      <SheetContent onOpenAutoFocus={focusPanel} className="gap-0">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="display text-xl">Cart</SheetTitle>
          <SheetDescription className={count === 0 ? "sr-only" : undefined}>{countOf(count, "item")}</SheetDescription>
        </SheetHeader>

        {count === 0 ? (
          <div className="flex flex-1 flex-col items-start gap-4 px-5 py-10">
            <p className="max-w-xs text-base text-muted-foreground">
              Nothing here yet. Anything you add stays here until you order or remove it.
            </p>
            <Button asChild><Link href="/shop" onClick={close}>Browse products</Link></Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5"><CartLines onNavigate={close} /></div>
            <SheetFooter className="gap-4 border-t p-5">
              <FreeDeliveryMeter />
              <p className="flex justify-between text-lg font-semibold">
                <span>Subtotal</span>
                <span>{formatMoney(subtotal, country.currency)}</span>
              </p>
              {hasProblem
                ? <Button size="lg" disabled>Fix the marked items first</Button>
                : <Button size="lg" asChild><Link href="/checkout" onClick={close}>Check out</Link></Button>}
              <Button variant="outline" size="lg" asChild><Link href="/cart" onClick={close}>View cart</Link></Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
