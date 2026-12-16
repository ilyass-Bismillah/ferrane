import type { Metadata } from "next";
import { Suspense } from "react";
import { Shop, ShopFallback } from "@/components/shop/shop-view";

export const metadata: Metadata = {
  title: "All products",
  description: "Headphones, keyboards, monitors, chargers and more.",
};

export default function ShopPage() {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <Suspense fallback={<ShopFallback />}><Shop /></Suspense>
    </div>
  );
}
