import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/data/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div aria-hidden className="shell py-28"><Skeleton className="h-96" /></div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

/**
 * Layouts do not re-run on every navigation, so this check only decides what to
 * show. Each admin query and action calls `requireAdmin` for itself.
 */
async function AdminShell({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="border-b">
        <div className="shell flex min-h-16 flex-wrap items-center justify-between gap-x-6">
          <div className="flex flex-wrap items-center gap-x-8">
            <Logo />
            <AdminNav />
          </div>
          <Button variant="ghost" asChild className="-mr-4 max-sm:hidden"><Link href="/">View shop</Link></Button>
        </div>
      </header>
      <main id="main" className="shell flex-1 py-8 lg:py-10">{children}</main>
    </>
  );
}
