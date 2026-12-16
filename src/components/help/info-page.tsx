import Link from "next/link";
import type { ReactNode } from "react";

const links = [["/faq", "Questions"], ["/shipping", "Delivery"], ["/returns", "Returns and warranty"], ["/track", "Track an order"]];

/** Frame of the help pages: title, intro and a way to the other ones. */
export function InfoPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <header className="mb-12 space-y-4">
        <h1 className="display text-4xl sm:text-5xl">{title}</h1>
        <p className="max-w-prose text-lg text-muted-foreground">{intro}</p>
      </header>
      {children}
      <nav aria-label="Help" className="mt-20 flex flex-wrap gap-x-8 gap-y-2 border-t pt-6">
        {links.map(([href, label]) => <Link key={href} href={href} className="py-1 underline underline-offset-4">{label}</Link>)}
      </nav>
    </div>
  );
}
