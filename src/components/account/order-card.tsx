import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/order/status-badge";
import { ProductImage } from "@/components/product-image";
import { formatDate, formatWindow } from "@/lib/dates";
import { count } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import type { Order } from "@/lib/types";

export function OrderCard({ order }: { order: Order }) {
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const isOpen = order.status !== "cancelled" && order.status !== "delivered";
  return (
    <article className="relative space-y-4 rounded-xl border p-5 transition-colors hover:border-input">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className="text-lg font-semibold">
          <Link href={`/order/${order.id}`} className="after:absolute after:inset-0 after:rounded-xl">Order {order.number}</Link>
        </h3>
        <StatusBadge status={order.status} />
        <p className="ml-auto font-semibold">{formatMoney(order.total, order.currency)}</p>
      </div>
      <div className="flex items-center gap-3">
        <ul className="flex gap-2">
          {order.items.slice(0, 4).map((item) => (
            <li key={item.variant_id} className="relative size-14 overflow-hidden rounded-lg"><ProductImage photo={item.photo} alt={item.product_name} sizes="56px" /></li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          {count(units, "item")}, {formatDate(order.created_at)}
          {isOpen && <><br />Expected {formatWindow(order.arrives)}</>}
        </p>
        <ChevronRightIcon aria-hidden className="ml-auto size-5 shrink-0 text-muted-foreground" />
      </div>
    </article>
  );
}
