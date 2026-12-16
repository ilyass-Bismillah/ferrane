"use client";

import { PrinterIcon, RotateCcwIcon } from "lucide-react";
import { toast } from "sonner";
import { addToCart, roomFor } from "@/components/cart/add";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { Order } from "@/lib/types";
import { findVariant, useCatalog } from "@/stores/catalog";
import { orders } from "@/stores/orders";
import { cartPanel } from "@/stores/panels";

export function OrderActions({ order }: { order: Order }) {
  const products = useCatalog();

  function buyAgain() {
    let added = 0;
    for (const item of order.items) {
      const found = findVariant(products, item.variant_id);
      const quantity = found ? Math.min(item.quantity, roomFor(found.variant)) : 0;
      if (found && quantity > 0 && addToCart(found.product, found.variant, quantity, { open: false })) added++;
    }
    if (added > 0) cartPanel.set(true);
    if (added < order.items.length) toast.error(added === 0 ? "None of these products can be added right now." : "Some products could not be added.");
  }

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Button variant="outline" onClick={buyAgain}><RotateCcwIcon /> Buy again</Button>
      <Button variant="outline" onClick={() => window.print()}><PrinterIcon /> Print</Button>
      {order.status === "pending" && (
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="destructive">Cancel order</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel order {order.number}?</AlertDialogTitle>
              <AlertDialogDescription>Nothing will be sent. This cannot be undone, but you can order again.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (orders.setStatus(order.id, "cancelled")) toast.success(`Order ${order.number} is cancelled`);
                  else toast.error("This order can no longer be cancelled.");
                }}
              >
                Cancel order
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
