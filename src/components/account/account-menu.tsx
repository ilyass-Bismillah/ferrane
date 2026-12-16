"use client";

import { HeartIcon, LogOutIcon, MapPinIcon, PackageIcon, SettingsIcon, UserIcon } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { initials } from "@/lib/format";
import { profiles, useProfile } from "@/stores/profile";

const links = [
  { href: "/account", label: "Overview", icon: UserIcon },
  { href: "/account/orders", label: "Orders", icon: PackageIcon },
  { href: "/account/addresses", label: "Addresses", icon: MapPinIcon },
  { href: "/wishlist", label: "Wishlist", icon: HeartIcon },
  { href: "/account/settings", label: "Settings", icon: SettingsIcon },
];

export function AccountMenu() {
  const profile = useProfile();

  if (!profile) {
    return (
      <Button variant="ghost" asChild className="px-2.5">
        <Link href="/account" aria-label="Sign in">
          <UserIcon className="size-5" />
          <span className="max-xl:hidden">Sign in</span>
        </Link>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Account of ${profile.full_name}`}>
          <Avatar><AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">{initials(profile.full_name)}</AvatarFallback></Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="py-2">
          <span className="block truncate text-base font-semibold text-foreground">{profile.full_name}</span>
          <span className="block truncate font-normal text-muted-foreground">{profile.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {links.map(({ href, label, icon: Icon }) => (
          <DropdownMenuItem key={href} asChild className="py-2"><Link href={href}><Icon /> {label}</Link></DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="py-2" onSelect={profiles.signOut}><LogOutIcon /> Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
