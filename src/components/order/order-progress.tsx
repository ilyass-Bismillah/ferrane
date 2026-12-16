import { CheckIcon } from "lucide-react";
import { formatDate } from "@/lib/dates";
import { ORDER_STEPS, STATUS_LABEL } from "@/lib/order-status";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The four steps of an order, with the day each one happened. */
export function OrderProgress({ order }: { order: Pick<Order, "status" | "events"> }) {
  const dateOf = (status: Order["status"]) => order.events.find((event) => event.status === status)?.created_at;
  const cancelled = dateOf("cancelled");
  if (cancelled) return <p>Cancelled on {formatDate(cancelled)}. Nothing will be sent.</p>;

  const current = ORDER_STEPS.findIndex((step) => step === order.status);
  return (
    <ol className="grid gap-y-5 sm:grid-cols-4">
      {ORDER_STEPS.map((step, index) => {
        const isDone = index <= current;
        const date = dateOf(step);
        return (
          <li key={step} aria-current={index === current ? "step" : undefined} className="relative flex items-center gap-3 sm:flex-col sm:items-start">
            {index > 0 && (
              <span
                aria-hidden
                className={cn(
                  "absolute max-sm:bottom-1/2 max-sm:left-[15px] max-sm:mb-4 max-sm:h-5 max-sm:w-0.5 sm:top-[15px] sm:right-full sm:h-0.5 sm:w-[calc(100%-2rem)]",
                  isDone ? "bg-primary" : "bg-border",
                )}
              />
            )}
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", isDone ? "bg-primary text-primary-foreground" : "border-2 text-transparent")}>
              <CheckIcon aria-hidden className="size-4" />
            </span>
            <span>
              <span className={cn("block font-medium", !isDone && "text-muted-foreground")}>{STATUS_LABEL[step]}</span>
              {date && <time dateTime={date} className="block text-sm text-muted-foreground">{formatDate(date)}</time>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
