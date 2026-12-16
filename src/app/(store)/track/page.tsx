import type { Metadata } from "next";
import { TrackForm } from "@/components/order/track-form";

export const metadata: Metadata = { title: "Track an order", description: "See where your order is." };

export default function Page() {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="display mb-3 text-4xl sm:text-5xl">Track an order</h1>
      <p className="mb-8 max-w-prose text-lg text-muted-foreground">The number is on your order page, next to the word “Order”.</p>
      <TrackForm />
    </div>
  );
}
