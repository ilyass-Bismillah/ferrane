import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { OrdersList } from "@/components/account/orders-list";

export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return (
    <AccountShell>
      <h1 className="display mb-8 text-4xl sm:text-5xl">Orders</h1>
      <OrdersList />
    </AccountShell>
  );
}
