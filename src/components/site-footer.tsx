import Link from "next/link";
import { store } from "@/config/store";
import { getCollections } from "@/data/catalog";

export async function SiteFooter() {
  const collections = await getCollections();
  const link = "inline-block py-1 underline-offset-4 hover:underline";

  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      <div className="shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <p className="display max-w-xs text-2xl">{store.tagline}.</p>
        <nav aria-label="Collections">
          <ul>
            {collections.map((collection) => (
              <li key={collection.id}>
                <Link href={`/shop?collection=${collection.slug}`} className={link}>{collection.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Help">
          <ul>
            <li><Link href="/#delivery" className={link}>Delivery</Link></li>
            <li><Link href="/account" className={link}>Your orders</Link></li>
          </ul>
        </nav>
        <address className="not-italic">
          <a href={`mailto:${store.email}`} className={link}>{store.email}</a>
          <br />
          <a href={`tel:${store.phone.replace(/\s/g, "")}`} className={link}>{store.phone}</a>
        </address>
      </div>
    </footer>
  );
}
