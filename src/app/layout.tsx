import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/cart-provider";
import { MarketProvider } from "@/components/market/market-provider";
import { Toaster } from "@/components/ui/sonner";
import { store } from "@/config/store";
import { getCountries } from "@/data/catalog";
import { siteUrl } from "@/lib/env";
import { marketScript } from "@/lib/market";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-schibsted" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${store.name} · ${store.tagline}`, template: `%s · ${store.name}` },
  description: store.description,
  openGraph: { siteName: store.name, type: "website", locale: store.locale },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const countries = await getCountries();
  const start = countries.find(({ code }) => code === store.defaultCountry);
  return (
    <html
      data-scroll-behavior="smooth"
      lang={store.locale}
      className={schibsted.variable}
      data-country={start?.code}
      data-currency={start?.currency}
      // The script below replaces the two attributes above before React starts.
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <script dangerouslySetInnerHTML={{ __html: marketScript(countries, store.defaultCountry) }} />
        <MarketProvider countries={countries}>
          <CartProvider>{children}</CartProvider>
        </MarketProvider>
        <Toaster position="bottom-left" />
      </body>
    </html>
  );
}
