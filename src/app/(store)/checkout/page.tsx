import type { Metadata } from "next";
import { Checkout } from "@/components/checkout/checkout";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function Page() {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="display mb-8 text-4xl sm:text-5xl">Checkout</h1>
      <Checkout />
    </div>
  );
}
