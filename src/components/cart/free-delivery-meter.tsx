"use client";

import { motion } from "motion/react";
import { useMarket } from "@/components/market/market-provider";
import { formatMoney } from "@/lib/money";
import { useCart } from "@/components/cart/use-cart";

export function FreeDeliveryMeter() {
  const { subtotal } = useCart();
  const { country: { zone, currency } } = useMarket();
  const goal = zone.free_over[currency];
  const left = goal - subtotal;
  return (
    <div className="space-y-2 text-sm">
      <p aria-live="polite">
        {left > 0 ? <>Add <span className="font-semibold">{formatMoney(left, currency)}</span> for free delivery</> : "Standard delivery is free"}
      </p>
      <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-secondary">
        <motion.div
          className="h-full origin-left rounded-full bg-signal"
          initial={false}
          animate={{ scaleX: Math.min(subtotal / goal, 1) }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
