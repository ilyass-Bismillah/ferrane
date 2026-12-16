import Link from "next/link";
import { store } from "@/config/store";
import { COLLECTIONS } from "@/data/collections";

const columns = [
  { title: "Shop", links: [
    ["/shop", "All products"],
    ...COLLECTIONS.map(({ slug, name }) => [`/shop?collection=${slug}`, name]),
    ["/compare", "Compare"],
  ] },
  { title: "Help", links: [["/faq", "Questions"], ["/shipping", "Delivery"], ["/returns", "Returns and warranty"], ["/track", "Track an order"]] },
  { title: "You", links: [["/account", "Account"], ["/account/orders", "Orders"], ["/wishlist", "Wishlist"], ["/cart", "Cart"]] },
  { title: store.name, links: [["/about", "About"], ["/admin/orders", "Shop admin"]] },
];

export function SiteFooter() {
  const link = "inline-block py-1 underline-offset-4 hover:underline";
  return (
    <footer className="mt-auto bg-primary text-primary-foreground print:hidden">
      <div className="shell grid gap-12 py-14 lg:grid-cols-[1.4fr_3fr] lg:py-20">
        <div className="space-y-6">
          <p className="display max-w-xs text-3xl">{store.tagline}, delivered to your door.</p>
          <address className="text-primary-foreground/80 not-italic">
            <a href={`mailto:${store.email}`} className={link}>{store.email}</a>
            <br />
            <a href={`tel:${store.phone.replace(/\s/g, "")}`} className={link}>{store.phone}</a>
          </address>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-2 font-semibold">{title}</h2>
              <ul className="text-primary-foreground/80">
                {links.map(([href, label]) => <li key={href}><Link href={href} className={link}>{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      {store.isDemo && (
        <p className="shell border-t border-primary-foreground/15 py-5 text-sm text-primary-foreground/70">
          A portfolio project. The brand and its products are invented, and orders are not charged or shipped.
          Photos by photographers on <a href="https://unsplash.com" className="underline underline-offset-4">Unsplash</a>.
        </p>
      )}
    </footer>
  );
}
