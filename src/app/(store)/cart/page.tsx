import type { Metadata } from "next";
import { CartPage } from "@/components/cart/cart-page";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function Page() {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="display mb-8 text-4xl sm:text-5xl">Cart</h1>
      <CartPage />
    </div>
  );
}
