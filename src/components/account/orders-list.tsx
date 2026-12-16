"use client";

import Link from "next/link";
import { useState } from "react";
import { useAccount } from "@/components/account/account-shell";
import { OrderCard } from "@/components/account/order-card";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Order } from "@/lib/types";
import { ordersOf, useOrders } from "@/stores/orders";

const groups: { value: string; label: string; has: (order: Order) => boolean }[] = [
  { value: "all", label: "All", has: () => true },
  { value: "open", label: "On the way", has: ({ status }) => status !== "delivered" && status !== "cancelled" },
  { value: "delivered", label: "Delivered", has: ({ status }) => status === "delivered" },
  { value: "cancelled", label: "Cancelled", has: ({ status }) => status === "cancelled" },
];

export function OrdersList() {
  const orders = ordersOf(useOrders(), useAccount());
  const [tab, setTab] = useState("all");

  if (orders.length === 0) {
    return (
      <EmptyState title="No orders yet" action={<Button asChild><Link href="/shop">Browse products</Link></Button>}>
        Everything you order shows up here, also orders placed without signing in if you used the same email.
      </EmptyState>
    );
  }
  return (
    <Tabs value={tab} onValueChange={setTab} className="gap-6">
      <TabsList className="max-w-full justify-start overflow-x-auto group-data-horizontal/tabs:h-11">
        {groups.map(({ value, label }) => <TabsTrigger key={value} value={value} className="px-3 text-base">{label}</TabsTrigger>)}
      </TabsList>
      {groups.map(({ value, has }) => {
        const items = orders.filter(has);
        return (
          <TabsContent key={value} value={value} className="space-y-4 text-base">
            {items.length > 0 ? items.map((order) => <OrderCard key={order.id} order={order} />) : <p className="py-6 text-muted-foreground">None right now.</p>}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
