import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { Overview } from "@/components/account/overview";

export const metadata: Metadata = { title: "Account" };

export default function Page() {
  return <AccountShell><Overview /></AccountShell>;
}
