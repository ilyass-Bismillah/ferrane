import type { Metadata } from "next";
import { OrdersTable } from "@/components/admin/orders-table";
import { WhenReady } from "@/components/admin/when-ready";

export const metadata: Metadata = { title: "Orders, admin" };

export default function AdminOrdersPage() {
  return (
    <>
      <h1 className="display mb-6 text-3xl">Orders</h1>
      <WhenReady><OrdersTable /></WhenReady>
    </>
  );
}
