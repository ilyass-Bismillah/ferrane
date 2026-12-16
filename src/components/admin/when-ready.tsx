"use client";

import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/stores/local-store";

/** Waits for the saved data, so the admin never shows or edits the shipped one by mistake. */
export const WhenReady = ({ children }: { children: ReactNode }) =>
  useHydrated() ? children : <Skeleton className="h-96" />;
