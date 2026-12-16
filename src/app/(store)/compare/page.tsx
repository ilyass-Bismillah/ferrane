import type { Metadata } from "next";
import { Suspense } from "react";
import { Comparison } from "@/components/compare/comparison";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Compare products",
  description: "Put up to three products side by side.",
};

export default function ComparePage() {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="display mb-10 text-4xl sm:text-5xl">Compare</h1>
      <Suspense fallback={<Skeleton className="h-112" />}><Comparison /></Suspense>
    </div>
  );
}
