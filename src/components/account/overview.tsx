"use client";

import Link from "next/link";
import { useAccount } from "@/components/account/account-shell";
import { OrderCard } from "@/components/account/order-card";
import { AddressText } from "@/components/address-text";
import { EmptyState } from "@/components/empty-state";
import { RecentlyViewed } from "@/components/recently-viewed";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { useWishlist } from "@/stores/lists";
import { ordersOf, useOrders } from "@/stores/orders";

export function Overview() {
  const profile = useAccount();
  const orders = ordersOf(useOrders(), profile);
  const wished = useWishlist();
  const home = profile.addresses.find(({ id }) => id === profile.default_address);

  return (
    <div className="space-y-14">
      <div className="space-y-2">
        <h1 className="display text-4xl sm:text-5xl">Hello {profile.full_name.split(" ")[0]}</h1>
        <p className="text-muted-foreground">Customer since {formatDate(profile.created_at)}</p>
      </div>

      <ul className="grid grid-cols-3 divide-x rounded-xl border">
        {[
          ["/account/orders", orders.length, "Orders"],
          ["/account/addresses", profile.addresses.length, "Addresses"],
          ["/wishlist", wished.length, "Wishlist"],
        ].map(([href, value, label]) => (
          <li key={href}>
            <Link href={String(href)} className="group block p-4 sm:p-6">
              <span className="display block text-3xl tabular-nums sm:text-4xl">{value}</span>
              <span className="mt-1 block text-sm text-muted-foreground underline-offset-4 group-hover:underline sm:text-base">{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="space-y-5">
        <div className="flex items-baseline justify-between">
          <h2 className="display text-2xl">Latest order</h2>
          {orders.length > 1 && <Link href="/account/orders" className="underline underline-offset-4">All orders</Link>}
        </div>
        {orders.length > 0 ? <OrderCard order={orders[0]} /> : (
          <EmptyState title="No orders yet" action={<Button asChild><Link href="/shop">Browse products</Link></Button>}>
            Your first one will be here, with its delivery date.
          </EmptyState>
        )}
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border p-5">
          <h2 className="font-semibold">Default address</h2>
          <div className="text-muted-foreground">{home ? <AddressText address={home} /> : "None yet. Add one and checkout is filled in for you."}</div>
          <Link href="/account/addresses" className="inline-block py-1 underline underline-offset-4">{home ? "Change" : "Add an address"}</Link>
        </div>
        <div className="space-y-3 rounded-xl border p-5">
          <h2 className="font-semibold">Contact</h2>
          <p className="break-words text-muted-foreground">{profile.email}<br />{profile.phone || "No phone number"}</p>
          <Link href="/account/settings" className="inline-block py-1 underline underline-offset-4">Change</Link>
        </div>
      </section>

      <RecentlyViewed />
    </div>
  );
}
