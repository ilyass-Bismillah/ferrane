"use client";

import { Choice } from "@/components/checkout/choice";
import { useMarket } from "@/components/market/market-provider";
import { Button } from "@/components/ui/button";
import { RadioGroup } from "@/components/ui/radio-group";
import { formatWindow } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { METHOD_LABEL } from "@/lib/order-status";
import { arrivalFor, shippingFor } from "@/lib/pricing";
import type { DeliveryMethod } from "@/lib/types";
import { useCart } from "@/components/cart/use-cart";
import { checkoutDraft, useCheckoutDraft } from "@/stores/checkout-draft";
import { useToday } from "@/stores/local-store";

export function DeliveryStep({ onDone }: { onDone: () => void }) {
  const { method } = useCheckoutDraft();
  const { subtotal } = useCart();
  const { country: { zone, currency } } = useMarket();
  const today = useToday();
  return (
    <div className="space-y-6">
      <RadioGroup aria-label="Delivery method" value={method} onValueChange={(next) => checkoutDraft.set({ method: next as DeliveryMethod })} className="gap-3">
        {(["standard", "express"] as const).map((option) => {
          const cost = shippingFor(zone, subtotal, currency, option);
          const [from, to] = option === "express" ? zone.express.days : zone.days;
          return (
            <Choice key={option} value={option} title={METHOD_LABEL[option]} aside={cost === 0 ? "Free" : formatMoney(cost, currency)}>
              {today && `Arrives ${formatWindow(arrivalFor(zone, option, today))}. `}{from}–{to} working days, with tracking.
            </Choice>
          );
        })}
      </RadioGroup>
      <Button size="lg" className="max-sm:w-full" onClick={onDone}>Continue to payment</Button>
    </div>
  );
}
