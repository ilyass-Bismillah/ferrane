"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { formatWindow } from "@/lib/dates";
import { STATUS_LABEL } from "@/lib/order-status";
import { ordersOf, useOrders } from "@/stores/orders";
import { useProfile } from "@/stores/profile";

/** One line for a signed-in customer: their parcel if one is coming, else their account. */
export function WelcomeBack() {
  const profile = useProfile();
  const orders = useOrders();
  if (!profile) return null;

  const coming = ordersOf(orders, profile).find(({ status }) => status !== "delivered" && status !== "cancelled");
  return (
    <div className="border-b bg-muted">
      <Link
        href={coming ? `/order/${coming.id}` : "/account"}
        className="shell group flex items-center justify-between gap-4 py-3.5 text-sm sm:text-base"
      >
        <span>
          <span className="font-semibold">Hello {profile.full_name.split(" ")[0]}.</span>{" "}
          {coming
            ? <>Order {coming.number}: {STATUS_LABEL[coming.status].toLowerCase()}, expected {formatWindow(coming.arrives)}.</>
            : <>Your orders, addresses and wishlist are in your account.</>}
        </span>
        <ArrowRightIcon className="size-4 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
      </Link>
    </div>
  );
}
