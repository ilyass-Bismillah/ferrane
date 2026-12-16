import { ProductImage } from "@/components/product-image";
import type { OrderEvent, OrderLine } from "@/data/orders";
import { formatDate } from "@/lib/format";
import { formatMoney, type Currency } from "@/lib/money";
import { STATUS_LABEL } from "@/lib/order-status";

type Totals = {
  currency: Currency;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  country_name: string;
};

export function OrderItems({ items, totals }: { items: OrderLine[]; totals: Totals }) {
  const money = (cents: number) => formatMoney(cents, totals.currency);
  return (
    <div>
      <ul className="border-t">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4 border-b py-4">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-lg">
              <ProductImage photo={item.photo} sizes="80px" alt="" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{item.product_name}</p>
              <p className="text-sm text-muted-foreground">
                {item.variant_name} · {item.sku}
                <br />
                Quantity {item.quantity}{item.plug && `, type ${item.plug} plug`}
              </p>
            </div>
            <p className="tabular-nums">{money(item.unit_price_cents * item.quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="ml-auto max-w-xs space-y-1.5 pt-4 [&_dd]:tabular-nums">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{money(totals.subtotal_cents)}</dd>
        </div>
        <div className="flex justify-between gap-6">
          <dt>Delivery, {totals.country_name}</dt>
          <dd>{totals.shipping_cents === 0 ? "Free" : money(totals.shipping_cents)}</dd>
        </div>
        <div className="flex justify-between border-t pt-2 text-lg font-semibold">
          <dt>Total</dt>
          <dd>{money(totals.total_cents)}</dd>
        </div>
      </dl>
    </div>
  );
}

export function OrderTimeline({ events }: { events: OrderEvent[] }) {
  return (
    <ol className="space-y-3">
      {events.map((event, index) => {
        const current = index === events.length - 1;
        return (
          <li key={`${event.status}-${event.created_at}`} className="flex items-baseline gap-3">
            <span aria-hidden className={current ? "size-2.5 rounded-full bg-primary" : "size-2.5 rounded-full bg-input"} />
            <span className={current ? "font-medium" : "text-muted-foreground"}>{STATUS_LABEL[event.status]}</span>
            <time dateTime={event.created_at} className="ml-auto text-sm text-muted-foreground">
              {formatDate(event.created_at)}
            </time>
          </li>
        );
      })}
    </ol>
  );
}

type Contact = {
  full_name: string; phone: string; email: string; note: string;
  address: string; city: string; region: string; postal_code: string; country_name: string;
};

export function OrderContact({ order }: { order: Contact }) {
  return (
    <div className="space-y-3">
      <address className="leading-relaxed not-italic">
        {order.full_name}
        <br />
        {order.address}
        <br />
        {[order.city, order.region, order.postal_code].filter(Boolean).join(", ")}
        <br />
        {order.country_name}
        <br />
        <a href={`tel:${order.phone}`} className="underline-offset-4 hover:underline">{order.phone}</a>
        <br />
        <a href={`mailto:${order.email}`} className="break-all underline-offset-4 hover:underline">{order.email}</a>
      </address>
      {order.note && <p className="border-l-2 border-signal pl-3 whitespace-pre-line">{order.note}</p>}
    </div>
  );
}
