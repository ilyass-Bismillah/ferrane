import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { robots: { index: false } };

/** Open to everyone on purpose: it only changes the shop in the visitor's own browser. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b">
        <div className="shell flex min-h-16 flex-wrap items-center justify-between gap-x-6">
          <div className="flex flex-wrap items-center gap-x-8">
            <Logo />
            {/* Which link is current depends on the URL. */}
            <Suspense fallback={<div className="h-12 w-44" />}><AdminNav /></Suspense>
          </div>
          <Button variant="ghost" asChild className="-mr-4 max-sm:hidden"><Link href="/">View shop</Link></Button>
        </div>
      </header>
      <p className="shell py-3 text-sm text-muted-foreground">Demo admin. What you change here is saved in this browser and only you see it.</p>
      <main id="main" className="shell flex-1 py-6 lg:py-8">{children}</main>
    </>
  );
}
