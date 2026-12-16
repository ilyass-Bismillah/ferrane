import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { Settings } from "@/components/account/settings";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <AccountShell>
      <h1 className="display mb-8 text-4xl sm:text-5xl">Settings</h1>
      <Settings />
    </AccountShell>
  );
}
