import type { Metadata } from "next";
import { Wishlist } from "@/components/wishlist";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function Page() {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="display mb-4 text-4xl sm:text-5xl">Wishlist</h1>
      <Wishlist />
    </div>
  );
}
