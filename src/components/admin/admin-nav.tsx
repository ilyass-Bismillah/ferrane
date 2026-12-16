"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { segment: "orders", label: "Orders" },
  { segment: "products", label: "Products" },
];

export function AdminNav() {
  const current = useSelectedLayoutSegment();
  return (
    <nav aria-label="Admin" className="flex">
      {links.map(({ segment, label }) => (
        <Link
          key={segment}
          href={`/admin/${segment}`}
          aria-current={current === segment ? "page" : undefined}
          className={cn(
            "px-3 py-3 underline-offset-8 hover:text-foreground",
            current === segment ? "font-semibold underline decoration-2" : "text-muted-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
