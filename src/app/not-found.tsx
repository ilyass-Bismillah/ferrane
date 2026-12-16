import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="shell space-y-12 py-6">
      <Logo />
      <EmptyState title="There is nothing at this address" action={<Button asChild><Link href="/shop">Browse products</Link></Button>}>
        The product may have been retired, or the link was mistyped.
      </EmptyState>
    </main>
  );
}
