import { TileImage } from "@/components/tile-image";
import type { OrderEvent, OrderLine } from "@/data/orders";
import { boxes, formatArea, formatDate, formatMoney } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/order-status";

type Totals = { subtotal_cents: number; shipping_cents: number; total_cents: number; zone_name: string };

export function OrderItems({ items, totals }: { items: OrderLine[]; totals: Totals }) {
  return (
    <div>
      <ul className="border-t">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4 border-b py-4">
            <div className="size-18 shrink-0">
              <TileImage pattern={item.pattern} palette={item.palette} view="thumb" alt="" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{item.product_name}</p>
              <p className="text-sm text-muted-foreground">
                {item.variant_name} · {item.sku}
                <br />
                {boxes(item.quantity)}, {formatArea(item.box_m2 * item.quantity)}
              </p>
            </div>
            <p className="tabular-nums">{formatMoney(item.unit_price_cents * item.quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="ml-auto max-w-xs space-y-1.5 pt-4 tabular-nums">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{formatMoney(totals.subtotal_cents)}</dd>
        </div>
        <div className="flex justify-between gap-6">
          <dt>Delivery, {totals.zone_name}</dt>
          <dd>{totals.shipping_cents === 0 ? "Free" : formatMoney(totals.shipping_cents)}</dd>
        </div>
        <div className="flex justify-between border-t pt-2 text-lg font-semibold">
          <dt>Total</dt>
          <dd>{formatMoney(totals.total_cents)}</dd>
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
            <span aria-hidden className={current ? "size-2.5 bg-primary" : "size-2.5 bg-input"} />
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

type Contact = { full_name: string; phone: string; email: string; address: string; city: string; note: string };

export function OrderContact({ order }: { order: Contact }) {
  return (
    <div className="space-y-3">
      <address className="leading-relaxed not-italic">
        {order.full_name}
        <br />
        {order.address}
        <br />
        {order.city}
        <br />
        <a href={`tel:${order.phone}`} className="underline-offset-4 hover:underline">{order.phone}</a>
        <br />
        <a href={`mailto:${order.email}`} className="break-all underline-offset-4 hover:underline">{order.email}</a>
      </address>
      {order.note && <p className="border-l-2 border-saffron pl-3 whitespace-pre-line">{order.note}</p>}
    </div>
  );
}
