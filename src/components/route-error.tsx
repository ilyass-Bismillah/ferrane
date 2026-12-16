"use client";

import { useEffect } from "react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="shell py-16">
      <EmptyState title="This page did not load" action={<Button onClick={retry}>Try again</Button>}>
        The shop could not reach its database. Your cart is safe.
      </EmptyState>
    </div>
  );
}
