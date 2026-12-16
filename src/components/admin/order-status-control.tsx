"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { setOrderStatus } from "@/actions/admin";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { NEXT_STATUS, STATUS_LABEL, type OrderStatus } from "@/lib/order-status";

const ACTION: Record<OrderStatus, string> = {
  pending: "",
  confirmed: "Confirm order",
  shipped: "Mark as shipped",
  delivered: "Mark as delivered",
  cancelled: "Cancel order",
};

export function OrderStatusControl({ orderId, number, status }: { orderId: string; number: number; status: OrderStatus }) {
  const [isPending, startTransition] = useTransition();

  function move(next: OrderStatus) {
    startTransition(async () => {
      const result = await setOrderStatus(orderId, next);
      if (result.ok) toast.success(`Order ${number}: ${STATUS_LABEL[next].toLowerCase()}`);
      else toast.error(result.message);
    });
  }

  const options = NEXT_STATUS[status];
  if (options.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {options.filter((next) => next !== "cancelled").map((next) => (
        <Button key={next} disabled={isPending} onClick={() => move(next)}>{ACTION[next]}</Button>
      ))}
      {options.includes("cancelled") && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" disabled={isPending}>{ACTION.cancelled}</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel order {number}?</AlertDialogTitle>
              <AlertDialogDescription>The items go back into stock. A cancelled order cannot be reopened.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep order</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => move("cancelled")}>Cancel order</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
