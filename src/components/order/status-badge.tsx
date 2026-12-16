import { Badge } from "@/components/ui/badge";
import { STATUS_LABEL, type OrderStatus } from "@/lib/order-status";
import { cn } from "@/lib/utils";

const tone: Record<OrderStatus, string> = {
  pending: "bg-saffron/25 text-foreground",
  confirmed: "bg-secondary text-foreground",
  shipped: "bg-primary/15 text-primary",
  delivered: "bg-primary text-primary-foreground",
  cancelled: "border-border bg-transparent text-muted-foreground",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge className={cn("h-6", tone[status])}>{STATUS_LABEL[status]}</Badge>;
}
