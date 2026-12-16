"use client";

import {
  ArrowRightIcon, BatteryChargingIcon, CableIcon, ChevronDownIcon, EarIcon, HeadphonesIcon, KeyboardIcon, MonitorIcon,
  MouseIcon, PlugIcon, SpeakerIcon, WebcamIcon, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { categoriesIn, COLLECTIONS } from "@/data/collections";

const ICONS: Record<string, LucideIcon> = {
  headphones: HeadphonesIcon, earbuds: EarIcon, speakers: SpeakerIcon, keyboards: KeyboardIcon, mice: MouseIcon,
  monitors: MonitorIcon, webcams: WebcamIcon, chargers: PlugIcon, cables: CableIcon, "power-banks": BatteryChargingIcon,
};

/** Every category in one menu, a column per collection. Small screens have them in the mobile menu. */
export function CategoryMenu() {
  return (
    // Not modal, so the page keeps its scrollbar and does not jump.
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="group px-3 aria-expanded:bg-muted">
          Categories
          <ChevronDownIcon className="transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={10} className="w-160 rounded-xl p-3">
        <div className="grid grid-cols-3 gap-3">
          {COLLECTIONS.map((collection) => (
            <DropdownMenuGroup key={collection.slug} aria-label={collection.name}>
              <DropdownMenuLabel className="px-3 text-sm text-muted-foreground">{collection.name}</DropdownMenuLabel>
              {categoriesIn(collection.slug).map(({ slug, name }) => {
                const Icon = ICONS[slug];
                return (
                  <DropdownMenuItem key={slug} asChild className="cursor-pointer gap-3 rounded-lg px-3 py-2.5 text-base">
                    <Link href={`/shop?category=${slug}`}>
                      {Icon && <Icon aria-hidden className="size-5" strokeWidth={1.75} />}
                      {name}
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          ))}
        </div>
        <DropdownMenuSeparator className="my-3" />
        <DropdownMenuItem asChild className="cursor-pointer justify-between rounded-lg px-3 py-2.5 text-base font-medium">
          <Link href="/shop">All products <ArrowRightIcon aria-hidden /></Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
