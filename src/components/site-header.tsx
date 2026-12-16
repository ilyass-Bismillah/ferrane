import { UserIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Logo } from "@/components/logo";
import { CountryButton } from "@/components/market/country-select";
import { Button } from "@/components/ui/button";
import { getViewer } from "@/data/session";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm">
      <a
        href="#main"
        className="sr-only z-50 bg-foreground px-4 py-3 text-background focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <div className="shell flex h-16 items-center justify-between gap-3">
        <Logo />
        <nav aria-label="Main" className="flex items-center">
          <Button variant="ghost" asChild className="px-3">
            <Link href="/shop">Shop</Link>
          </Button>
          <Button variant="ghost" asChild className="max-sm:hidden">
            <Link href="/compare">Compare</Link>
          </Button>
          <CountryButton />
          {/* The session is read per request, so only this link waits for it. */}
          <Suspense fallback={<AccountLink href="/account" label="Account" />}>
            <AccountNav />
          </Suspense>
          <CartDrawer />
        </nav>
      </div>
    </header>
  );
}

async function AccountNav() {
  const viewer = await getViewer();
  return (
    <>
      {viewer?.isAdmin && (
        <Button variant="ghost" asChild className="max-sm:hidden">
          <Link href="/admin/orders">Admin</Link>
        </Button>
      )}
      <AccountLink href={viewer ? "/account" : "/login"} label={viewer ? "Account" : "Sign in"} />
    </>
  );
}

function AccountLink({ href, label }: { href: string; label: string }) {
  return (
    <Button variant="ghost" asChild className="max-sm:px-2.5">
      <Link href={href} aria-label={label}>
        <UserIcon className="size-5 sm:hidden" />
        <span className="max-sm:hidden">{label}</span>
      </Link>
    </Button>
  );
}
