"use client";

import { ShoppingBagIcon } from "lucide-react";
import Link from "next/link";
import { CartLines } from "@/components/cart/cart-lines";
import { useCart } from "@/components/cart/cart-provider";
import { useMarket } from "@/components/market/market-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { count as countOf } from "@/lib/format";
import { formatMoney } from "@/lib/money";

export function CartDrawer() {
  const { count, status, subtotalCents, hasProblem, isOpen, setOpen, reload } = useCart();
  const { country } = useMarket();
  const close = () => setOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="px-2.5" aria-label={`Cart, ${countOf(count, "item")}`}>
          <ShoppingBagIcon className="size-5" />
          <span className="min-w-4 text-left tabular-nums">{count}</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="gap-0">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="display text-xl">Cart</SheetTitle>
          <SheetDescription className={count === 0 ? "sr-only" : undefined}>{countOf(count, "item")}</SheetDescription>
        </SheetHeader>

        {count === 0 ? (
          <div className="flex flex-1 flex-col items-start gap-4 px-5 py-10">
            <p className="max-w-xs text-base text-muted-foreground">
              Nothing here yet. Anything you add stays here until you order or remove it.
            </p>
            <Button asChild>
              <Link href="/shop" onClick={close}>Browse products</Link>
            </Button>
          </div>
        ) : status === "error" ? (
          <div className="flex flex-1 flex-col items-start gap-4 px-5 py-10">
            <p className="max-w-xs text-base text-muted-foreground">
              Prices could not be loaded. Your cart is saved.
            </p>
            <Button variant="outline" onClick={reload}>Try again</Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              <CartLines onNavigate={close} />
            </div>
            <SheetFooter className="gap-3 border-t p-5">
              <div className="flex items-baseline justify-between text-base">
                <span>Subtotal</span>
                <span className="font-semibold tabular-nums">{subtotalCents === null ? "…" : formatMoney(subtotalCents, country.currency)}</span>
              </div>
              <p className="text-sm text-muted-foreground">Delivery is added at checkout.</p>
              {hasProblem ? (
                <Button size="lg" disabled>Fix the items above to continue</Button>
              ) : (
                <Button size="lg" asChild>
                  <Link href="/checkout" onClick={close}>Check out</Link>
                </Button>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
