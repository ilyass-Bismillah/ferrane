import { Suspense, type ReactNode } from "react";
import { TileImage } from "@/components/tile-image";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-2">
      <div className="flex items-center px-5 py-16 md:px-10">
        <div className="mx-auto w-full max-w-sm">
          <Suspense>{children}</Suspense>
        </div>
      </div>
      <div className="relative max-lg:hidden">
        <TileImage pattern="star-cross" palette={["#1d5a44", "#d79a1e"]} alt="" loading="eager" className="absolute inset-0" />
      </div>
    </div>
  );
}
