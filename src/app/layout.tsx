import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/cart-provider";
import { Toaster } from "@/components/ui/sonner";
import { store } from "@/config/store";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${store.name} · ${store.tagline}`, template: `%s · ${store.name}` },
  description: store.description,
  openGraph: { siteName: store.name, type: "website", locale: store.locale },
};

export const viewport: Viewport = { themeColor: "#f6f7f5" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html data-scroll-behavior="smooth" lang={store.locale} className={archivo.variable}>
      <body className="flex min-h-dvh flex-col">
        <CartProvider>{children}</CartProvider>
        <Toaster position="bottom-left" />
      </body>
    </html>
  );
}
