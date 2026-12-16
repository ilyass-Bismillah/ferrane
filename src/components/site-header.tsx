import { HeartIcon } from "lucide-react";
import Link from "next/link";
import { AccountMenu } from "@/components/account/account-menu";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CategoryMenu } from "@/components/category-menu";
import { Logo } from "@/components/logo";
import { CountryButton } from "@/components/market/country-select";
import { FreeDeliveryLine } from "@/components/market/delivery";
import { MobileMenu } from "@/components/mobile-menu";
import { SearchButton, SearchDialog } from "@/components/search-dialog";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <>
      <div className="bg-primary text-sm text-primary-foreground print:hidden">
        <div className="shell flex h-9 items-center justify-between gap-6">
          <FreeDeliveryLine />
          <nav aria-label="Service" className="flex gap-5 max-md:hidden">
            <Link href="/compare" className="underline-offset-4 hover:underline">Compare</Link>
            <Link href="/track" className="underline-offset-4 hover:underline">Track an order</Link>
            <Link href="/returns" className="underline-offset-4 hover:underline">Returns</Link>
            <Link href="/faq" className="underline-offset-4 hover:underline">Help</Link>
          </nav>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm print:hidden">
        <a
          href="#main"
          className="sr-only z-50 bg-foreground px-4 py-3 text-background focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        <div className="shell flex h-16 items-center gap-2 lg:gap-6">
          <MobileMenu />
          <Logo />
          <div className="max-lg:hidden"><CategoryMenu /></div>
          <div className="mx-auto w-full max-w-xl max-lg:hidden"><SearchButton /></div>
          <div className="flex items-center max-lg:ml-auto">
            <div className="lg:hidden"><SearchButton /></div>
            <div className="max-sm:hidden"><CountryButton /></div>
            <Button variant="ghost" size="icon" asChild className="max-sm:hidden">
              <Link href="/wishlist" aria-label="Wishlist"><HeartIcon className="size-5" /></Link>
            </Button>
            <AccountMenu />
            <CartDrawer />
          </div>
        </div>
        <SearchDialog />
      </header>
    </>
  );
}
