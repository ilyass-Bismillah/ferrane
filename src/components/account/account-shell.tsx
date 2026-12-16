"use client";

import { createContext, Suspense, use, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignIn } from "@/components/account/sign-in";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { initials } from "@/lib/format";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/stores/local-store";
import { profiles, useProfile } from "@/stores/profile";

const links = [
  ["/account", "Overview"], ["/account/orders", "Orders"], ["/account/addresses", "Addresses"], ["/account/settings", "Settings"],
];

const AccountContext = createContext<Profile | null>(null);

/** The customer, for anything inside the account pages. */
export function useAccount(): Profile {
  const profile = use(AccountContext);
  if (!profile) throw new Error("useAccount must be used inside AccountShell");
  return profile;
}

/** Shows the page to a signed-in customer and the sign-in form to anyone else. */
export function AccountShell({ children }: { children: ReactNode }) {
  const isReady = useHydrated();
  const profile = useProfile();
  const pathname = usePathname();

  if (!isReady) return <Skeleton className="h-112" />;
  if (!profile) return <Suspense fallback={<Skeleton className="h-112" />}><SignIn /></Suspense>;

  return (
    <AccountContext value={profile}>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_1fr] lg:gap-16">
        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-center gap-3">
            <Avatar className="size-12"><AvatarFallback className="bg-primary font-semibold text-primary-foreground">{initials(profile.full_name)}</AvatarFallback></Avatar>
            <div className="min-w-0">
              <p className="truncate font-semibold">{profile.full_name}</p>
              <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
            </div>
          </div>
          <nav aria-label="Account" className="-mx-5 flex gap-1 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:px-0">
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={cn("rounded-lg px-3 py-2.5 whitespace-nowrap hover:bg-muted", pathname === href && "bg-muted font-semibold")}
              >
                {label}
              </Link>
            ))}
            <Link href="/wishlist" className="rounded-lg px-3 py-2.5 whitespace-nowrap hover:bg-muted">Wishlist</Link>
            <button type="button" onClick={profiles.signOut} className="rounded-lg px-3 py-2.5 text-left whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground">
              Sign out
            </button>
          </nav>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </AccountContext>
  );
}
