import type { ComponentProps, ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Shared = { name: string; label: string; error?: string; hint?: ReactNode };
type Props =
  | (Shared & { multiline?: false } & Omit<ComponentProps<"input">, "name">)
  | (Shared & { multiline: true } & Omit<ComponentProps<"textarea">, "name">);

/** Label, control, hint and error wired together for assistive technology. */
export function TextField({ name, label, error, hint, multiline, id = name, ...props }: Props) {
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  const control = {
    id,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": described || undefined,
  };
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {multiline ? (
        <Textarea {...control} {...(props as ComponentProps<"textarea">)} />
      ) : (
        <Input {...control} {...(props as ComponentProps<"input">)} />
      )}
      {hint && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
