"use client";

import { DownloadIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAccount } from "@/components/account/account-shell";
import { CountrySelect } from "@/components/market/country-select";
import { TextField } from "@/components/text-field";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { fieldErrors, profileSchema } from "@/lib/validation";
import { clearData, exportData } from "@/stores/browser-data";
import { profiles } from "@/stores/profile";

function download() {
  const url = URL.createObjectURL(new Blob([exportData()], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: url, download: "halfwave-data.json" }).click();
  URL.revokeObjectURL(url);
}

export function Settings() {
  const profile = useAccount();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = profileSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (!profiles.update(parsed.data)) return setErrors({ email: "Another profile in this browser uses this email." });
    setErrors({});
    toast.success("Your details are saved");
  }

  return (
    <div className="max-w-xl space-y-14">
      <section className="space-y-5">
        <h2 className="display text-2xl">Your details</h2>
        <form onSubmit={submit} noValidate className="space-y-5">
          <TextField name="full_name" label="Full name" autoComplete="name" defaultValue={profile.full_name} error={errors.full_name} />
          <TextField name="email" type="email" label="Email" autoComplete="email" defaultValue={profile.email} error={errors.email} />
          <TextField name="phone" type="tel" label="Phone (optional)" autoComplete="tel" defaultValue={profile.phone} error={errors.phone} hint="Filled in at checkout for the courier" />
          <Button type="submit">Save details</Button>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="display text-2xl">Delivery country</h2>
        <p className="text-muted-foreground">Sets the currency, the delivery cost and the plug everywhere in the shop.</p>
        <CountrySelect aria-label="Delivery country" className="max-w-xs" />
      </section>

      <section className="space-y-4">
        <h2 className="display text-2xl">Your data</h2>
        <p className="text-muted-foreground">
          Everything is saved in this browser and never sent anywhere. Clearing your browser data deletes it too.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={download}><DownloadIcon /> Download it</Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="destructive">Delete everything</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete everything?</AlertDialogTitle>
                <AlertDialogDescription>
                  Every profile, order, address, review and the cart are removed from this browser, and the shop admin starts over. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep my data</AlertDialogCancel>
                <AlertDialogAction onClick={clearData}>Delete everything</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>
    </div>
  );
}
