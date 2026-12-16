import { formatMoney } from "@/lib/money";
import type { Totals as Amounts } from "@/lib/pricing";
import type { Currency } from "@/lib/types";

type Props = { totals: Amounts; currency: Currency; promo: string | null; delivery: string };

export function Totals({ totals, currency, promo, delivery }: Props) {
  const money = (cents: number) => formatMoney(cents, currency);
  return (
    <dl className="space-y-2 [&>div]:flex [&>div]:justify-between [&>div]:gap-6">
      <div><dt>Subtotal</dt><dd>{money(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div><dt>Code {promo}</dt><dd>−{money(totals.discount)}</dd></div>}
      <div><dt>{delivery}</dt><dd>{totals.shipping === 0 ? "Free" : money(totals.shipping)}</dd></div>
      <div className="border-t pt-3 text-lg font-semibold"><dt>Total</dt><dd>{money(totals.total)}</dd></div>
    </dl>
  );
}
