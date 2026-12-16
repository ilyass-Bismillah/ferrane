"use client";

import { PlusIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAccount } from "@/components/account/account-shell";
import { AddressFields } from "@/components/address-fields";
import { AddressText } from "@/components/address-text";
import { EmptyState } from "@/components/empty-state";
import { CountryField } from "@/components/market/country-select";
import { useMarket } from "@/components/market/market-provider";
import { TextField } from "@/components/text-field";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import type { SavedAddress } from "@/lib/types";
import { checkAddress } from "@/lib/validation";
import { EMPTY_ADDRESS } from "@/stores/checkout-draft";
import { profiles } from "@/stores/profile";

export function AddressBook() {
  const profile = useAccount();
  const { country } = useMarket();
  // The address in the dialog. An empty id means a new one.
  const [editing, setEditing] = useState<SavedAddress | null>(null);
  const add = () => setEditing({ ...EMPTY_ADDRESS, id: "", label: "", full_name: profile.full_name, phone: profile.phone, country: country.code });

  return (
    <>
      {profile.addresses.length === 0 ? (
        <EmptyState title="No address yet" action={<Button onClick={add}><PlusIcon /> Add an address</Button>}>
          Checkout fills itself in from here.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {profile.addresses.map((address) => (
            <li key={address.id} className="flex flex-col gap-4 rounded-xl border p-5">
              <div className="flex items-center gap-3">
                <h2 className="font-semibold">{address.label}</h2>
                {address.id === profile.default_address && <Badge variant="secondary">Default</Badge>}
              </div>
              <div className="flex-1 text-muted-foreground"><AddressText address={address} /></div>
              <div className="-mb-1 -ml-2.5 flex flex-wrap">
                <Button variant="ghost" size="sm" onClick={() => setEditing(address)} aria-label={`Edit ${address.label}`}>Edit</Button>
                {address.id !== profile.default_address && (
                  <Button variant="ghost" size="sm" onClick={() => profiles.setDefaultAddress(address.id)} aria-label={`Make ${address.label} the default`}>Make default</Button>
                )}
                <DeleteAddress address={address} />
              </div>
            </li>
          ))}
          <li>
            <button type="button" onClick={add} className="flex size-full min-h-40 items-center justify-center gap-2 rounded-xl border-2 border-dashed font-medium transition-colors hover:border-input">
              <PlusIcon aria-hidden className="size-4" /> Add an address
            </button>
          </li>
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="display text-2xl">{editing?.id ? "Edit address" : "New address"}</DialogTitle>
            <DialogDescription>Saved in this browser only.</DialogDescription>
          </DialogHeader>
          {editing && <AddressForm key={editing.id} initial={editing} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function AddressForm({ initial, onDone }: { initial: SavedAddress; onDone: () => void }) {
  const { countries } = useMarket();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const country = countries.find(({ code }) => code === values.country) ?? countries[0];
  const change = (next: Partial<SavedAddress>) => setValues((current) => ({ ...current, ...next }));

  function submit(event: FormEvent) {
    event.preventDefault();
    const checked = checkAddress(values, country);
    if (!checked.data) return setErrors(checked.errors);
    profiles.saveAddress({ ...checked.data, label: values.label.trim() || checked.data.city }, initial.id || undefined);
    toast.success("Address saved");
    onDone();
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <TextField name="label" label="Name for this address (optional)" placeholder="Home, work" maxLength={30} value={values.label} onChange={(event) => change({ label: event.target.value })} />
      <Field>
        <FieldLabel htmlFor="address-country">Country</FieldLabel>
        <CountryField id="address-country" value={values.country} onValue={(code) => change({ country: code })} autoComplete="shipping country" />
      </Field>
      <AddressFields prefix="book" section="shipping" values={values} errors={errors} country={country} onChange={change} />
      <Button type="submit" size="lg" className="w-full">Save address</Button>
    </form>
  );
}

function DeleteAddress({ address }: { address: SavedAddress }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="ghost" size="sm" aria-label={`Delete ${address.label}`}>Delete</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {address.label}?</AlertDialogTitle>
          <AlertDialogDescription>Orders you have already placed keep their address.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction onClick={() => profiles.removeAddress(address.id)}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
