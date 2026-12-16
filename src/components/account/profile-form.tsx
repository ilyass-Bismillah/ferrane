"use client";

import { useActionState } from "react";
import { updateProfile } from "@/actions/account";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/text-field";
import { FieldGroup } from "@/components/ui/field";

export function ProfileForm({ fullName, phone }: { fullName: string; phone: string }) {
  const [state, action] = useActionState(updateProfile, {});
  return (
    <form action={action} noValidate>
      <FieldGroup>
        <TextField name="fullName" label="Full name" autoComplete="name" defaultValue={state.values?.fullName ?? fullName} error={state.errors?.fullName} />
        <TextField name="phone" label="Phone" type="tel" autoComplete="tel" defaultValue={state.values?.phone ?? phone} error={state.errors?.phone} />
        <div className="flex items-center gap-4">
          <SubmitButton variant="outline" pendingLabel="Saving…">Save details</SubmitButton>
          <p role="status" className="text-sm text-muted-foreground">{state.saved ? "Saved" : state.message}</p>
        </div>
      </FieldGroup>
    </form>
  );
}
