import Link from "next/link";
import { Totals } from "@/components/order/totals";
import { ProductImage } from "@/components/product-image";
import { formatMoney } from "@/lib/money";
import { METHOD_LABEL } from "@/lib/order-status";
import type { Order } from "@/lib/types";

export function OrderItems({ order }: { order: Order }) {
  return (
    <div>
      <ul className="border-t">
        {order.items.map((item) => (
          <li key={item.variant_id} className="flex gap-4 border-b py-4">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-lg"><ProductImage photo={item.photo} sizes="80px" alt="" /></div>
            <div className="min-w-0 flex-1">
              <Link href={`/shop/${item.slug}?finish=${item.sku}`} className="font-medium underline-offset-4 hover:underline">{item.product_name}</Link>
              <p className="text-sm text-muted-foreground">
                {item.variant_name} · {item.sku}
                <br />
                Quantity {item.quantity}{item.plug && `, type ${item.plug} plug`}
              </p>
            </div>
            <p>{formatMoney(item.unit_price * item.quantity, order.currency)}</p>
          </li>
        ))}
      </ul>
      <div className="ml-auto max-w-sm pt-5">
        <Totals totals={order} currency={order.currency} promo={order.promo} delivery={`${METHOD_LABEL[order.method]} delivery`} />
      </div>
    </div>
  );
}
