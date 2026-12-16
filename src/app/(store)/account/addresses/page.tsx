import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { AddressBook } from "@/components/account/address-book";

export const metadata: Metadata = { title: "Addresses" };

export default function Page() {
  return (
    <AccountShell>
      <h1 className="display mb-8 text-4xl sm:text-5xl">Addresses</h1>
      <AddressBook />
    </AccountShell>
  );
}
