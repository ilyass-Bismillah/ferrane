"use client";

import { useActionState, type ReactNode } from "react";
import type { AuthState } from "@/actions/auth";
import { SubmitButton } from "@/components/submit-button";
import { TextField } from "@/components/text-field";
import { FieldGroup } from "@/components/ui/field";

type FieldSpec = {
  name: string;
  label: string;
  type?: "text" | "email" | "password";
  autoComplete: string;
  hint?: string;
};

type Props = {
  title: string;
  action: (state: AuthState, form: FormData) => Promise<AuthState>;
  fields: FieldSpec[];
  submit: string;
  pending: string;
  next?: string;
  /** Replaces the form once an email is on its way. */
  sent?: string;
  footer?: ReactNode;
};

export function AuthForm({ title, action, fields, submit, pending, next, sent, footer }: Props) {
  const [state, formAction] = useActionState(action, {});

  return (
    <div className="space-y-8">
      <h1 className="display text-4xl">{title}</h1>
      {state.sent ? (
        <p role="status" className="text-lg leading-relaxed">
          {sent} <span className="font-medium">{state.values?.email}</span>.
        </p>
      ) : (
        <form action={formAction} noValidate>
          <FieldGroup>
            {fields.map((field) => (
              <TextField
                key={field.name}
                {...field}
                defaultValue={state.values?.[field.name]}
                error={state.errors?.[field.name]}
              />
            ))}
            {next && <input type="hidden" name="next" value={next} />}
            {state.message && (
              <p role="alert" className="border-l-2 border-destructive pl-3 text-sm text-destructive">{state.message}</p>
            )}
            <SubmitButton size="lg" pendingLabel={pending}>{submit}</SubmitButton>
          </FieldGroup>
        </form>
      )}
      {footer && (
        <div className="space-y-2 text-sm text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">
          {footer}
        </div>
      )}
    </div>
  );
}
