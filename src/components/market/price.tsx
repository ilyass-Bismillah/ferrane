import { CURRENCIES, formatMoney, type Prices } from "@/lib/money";

/**
 * Prints every currency and lets CSS show the visitor's one (see globals.css).
 * Pages stay static and cached for everybody, without a flash of the wrong price.
 */
export function Price({ prices }: { prices: Prices }) {
  return CURRENCIES.map((currency) => (
    <span key={currency} data-price={currency} className="tabular-nums">
      {formatMoney(prices[currency], currency)}
    </span>
  ));
}
