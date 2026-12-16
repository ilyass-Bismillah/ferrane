import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getShippingZones } from "@/data/catalog";
import { getViewer } from "@/data/session";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="shell py-10 lg:py-14">
      <h1 className="display mb-10 text-4xl sm:text-5xl">Checkout</h1>
      <Suspense
        fallback={
          <div aria-hidden className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
            <Skeleton className="h-112" />
            <Skeleton className="h-80" />
          </div>
        }
      >
        <Checkout />
      </Suspense>
    </div>
  );
}

async function Checkout() {
  const [viewer, zones] = await Promise.all([getViewer(), getShippingZones()]);
  return (
    <CheckoutForm
      zones={zones}
      defaults={{ fullName: viewer?.fullName ?? "", email: viewer?.email ?? "", phone: viewer?.phone ?? "" }}
    />
  );
}
