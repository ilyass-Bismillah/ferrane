import { PlugIcon, ShieldCheckIcon, TruckIcon, Undo2Icon } from "lucide-react";
import Link from "next/link";
import { FaqList } from "@/components/help/faq-list";
import { DeskSet } from "@/components/home/desk-set";
import { Hero } from "@/components/home/hero";
import { Range } from "@/components/home/range";
import { WelcomeBack } from "@/components/home/welcome-back";
import { DeliveryPanel } from "@/components/market/delivery";
import { ProductImage } from "@/components/product-image";
import { RecentlyViewed } from "@/components/recently-viewed";
import { store } from "@/config/store";
import { collectionOf, COLLECTIONS } from "@/data/collections";
import { COUNTRIES } from "@/data/countries";
import { FAQ } from "@/data/help";
import { PRODUCTS } from "@/data/products";

const service = [
  { icon: TruckIcon, title: `${COUNTRIES.length} countries`, text: "Standard or express, with dates before you pay", href: "/shipping" },
  { icon: PlugIcon, title: "Your plug", text: "The right one is in the box, no adapter", href: "/#delivery" },
  { icon: Undo2Icon, title: `${store.returnDays} days to return`, text: "Also when you have opened it", href: "/returns" },
  { icon: ShieldCheckIcon, title: "2 to 5 years", text: "Warranty on everything we sell", href: "/returns#warranty" },
];

/** The photo that stands for each collection. */
const COVER: Record<string, string> = { audio: "drum", desk: "row-75", power: "brick-67" };
const coverOf = (slug: string) =>
  (PRODUCTS.find((product) => product.slug === COVER[slug]) ?? PRODUCTS.find((product) => collectionOf(product.category) === slug))?.variants[0].photos[0];

export default function HomePage() {
  return (
    <>
      <WelcomeBack />
      <Hero />

      <ul className="shell grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4">
        {service.map(({ icon: Icon, title, text, href }) => (
          <li key={title}>
            <Link href={href} className="group flex gap-4 max-sm:flex-col max-sm:gap-2">
              <Icon aria-hidden className="size-6 shrink-0 text-signal" />
              <span>
                <span className="block font-semibold underline-offset-4 group-hover:underline">{title}</span>
                <span className="block text-sm text-muted-foreground">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="shell space-y-24 pt-6 pb-20 lg:space-y-32 lg:pb-28">
        <section aria-label="Collections" className="grid gap-4 sm:grid-cols-3 sm:gap-6">
          {COLLECTIONS.map(({ slug, name, description }) => {
            const photo = coverOf(slug);
            return (
              <Link key={slug} href={`/shop?collection=${slug}`} className="group space-y-4">
                <span className="relative block aspect-4/3 overflow-hidden rounded-2xl bg-muted sm:aspect-4/5">
                  {photo && (
                    <ProductImage photo={photo} alt="" sizes="(min-width: 640px) 33vw, 100vw" className="transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none" />
                  )}
                </span>
                <span className="block">
                  <span className="display block text-3xl underline-offset-8 group-hover:underline">{name}</span>
                  <span className="mt-2 block text-muted-foreground">{description}</span>
                </span>
              </Link>
            );
          })}
        </section>

        <Range />
        <DeskSet />

        <section id="delivery" className="grid grid-cols-1 gap-10 rounded-2xl bg-muted p-6 sm:p-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:p-16">
          <div className="space-y-4">
            <h2 className="display text-4xl sm:text-5xl">We deliver to {COUNTRIES.length} countries</h2>
            <p className="max-w-sm text-lg text-muted-foreground">
              Choose yours and the whole shop follows: currency, delivery and the plug in the box.
            </p>
          </div>
          <DeliveryPanel />
        </section>

        <RecentlyViewed />

        <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="space-y-4">
            <h2 className="display text-4xl sm:text-5xl">Before you order</h2>
            <p className="text-lg text-muted-foreground">
              More answers are on the <Link href="/faq" className="text-foreground underline underline-offset-4">help page</Link>.
            </p>
          </div>
          <FaqList items={FAQ[0].items} />
        </section>
      </div>
    </>
  );
}
