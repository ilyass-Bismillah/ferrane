import { Suspense, type ReactNode } from "react";
import { ProductImage } from "@/components/product-image";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-2">
      <div className="flex items-center px-5 py-16 md:px-10">
        <div className="mx-auto w-full max-w-sm">
          <Suspense>{children}</Suspense>
        </div>
      </div>
      <div className="relative max-lg:hidden">
        <ProductImage
          photo="https://images.unsplash.com/photo-1655560378428-7605bda51749?w=1600&q=80"
          alt=""
          sizes="50vw"
          loading="eager"
        />
      </div>
    </div>
  );
}
