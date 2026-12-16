"use client";

import { useMarket } from "@/components/market/market-provider";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatWindow } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { METHOD_LABEL } from "@/lib/order-status";
import { arrivalFor, shippingFor } from "@/lib/pricing";
import { useToday } from "@/stores/local-store";

/** Both methods for the chosen country, with real dates. */
export function DeliveryTable() {
  const { country: { name, zone, currency } } = useMarket();
  const today = useToday();
  const free = zone.free_over[currency];
  return (
    <div aria-live="polite">
      <h3 className="mb-2 text-base font-semibold">To {name}</h3>
      <Table className="text-base max-sm:text-sm [&_td]:whitespace-normal [&_th]:whitespace-normal">
        <TableHeader>
          <TableRow>
            <TableHead>Method</TableHead>
            <TableHead>Arrives</TableHead>
            <TableHead className="text-right">Cost</TableHead>
            <TableHead className="text-right max-sm:hidden">From {formatMoney(free, currency)}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(["standard", "express"] as const).map((method) => {
            const overFree = shippingFor(zone, free, currency, method);
            return (
              <TableRow key={method}>
                <TableCell className="font-medium">{METHOD_LABEL[method]}</TableCell>
                <TableCell>
                  {today ? formatWindow(arrivalFor(zone, method, today)) : `${(method === "express" ? zone.express.days : zone.days).join("–")} working days`}
                </TableCell>
                <TableCell className="text-right">{formatMoney(shippingFor(zone, 0, currency, method), currency)}</TableCell>
                <TableCell className="text-right max-sm:hidden">{overFree === 0 ? "Free" : formatMoney(overFree, currency)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
