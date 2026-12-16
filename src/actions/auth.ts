"use server";

import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/env";
import { safePath } from "@/lib/safe-path";
import { createSessionClient } from "@/lib/supabase/server";
import {
  fieldErrors, newPasswordSchema, resetSchema, signInSchema, signUpSchema,
} from "@/lib/validation";

export type AuthState = {
  errors?: Record<string, string>;
  message?: string;
  /** Set when the next step happens in the visitor's inbox. */
  sent?: boolean;
  /** Echoed back because React resets the form after an action. */
  values?: Record<string, string>;
};

const keep = (form: FormData, ...names: string[]) =>
  Object.fromEntries(names.map((name) => [name, String(form.get(name) ?? "")]));

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const values = keep(form, "email");
  const parsed = signInSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    const message =
      error.code === "email_not_confirmed"
        ? "Confirm your email first. The link is in your inbox."
        : error.code === "invalid_credentials"
          ? "Email or password is incorrect."
          : "Sign-in is not working right now. Try again in a minute.";
    return { message, values };
  }
  redirect(safePath(form.get("next")));
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const values = keep(form, "email", "fullName");
  const parsed = signUpSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const next = safePath(form.get("next"));
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${siteUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    if (error.code === "user_already_exists") {
      return { message: "That email already has an account. Sign in instead.", values };
    }
    if (error.code === "weak_password") {
      return { errors: { password: "Choose a stronger password" }, values };
    }
    return { message: "The account could not be created. Try again in a minute.", values };
  }
  if (!data.session) return { sent: true, values };
  redirect(next);
}

export async function requestPasswordReset(_: AuthState, form: FormData): Promise<AuthState> {
  const values = keep(form, "email");
  const parsed = resetSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const supabase = await createSessionClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/update-password`,
  });
  // Same answer either way, so the form does not reveal who has an account.
  return { sent: true, values };
}

export async function updatePassword(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = newPasswordSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") return { errors: { password: "That is your current password" } };
    if (error.code === "weak_password") return { errors: { password: "Choose a stronger password" } };
    return { message: "This link has expired. Request a new one." };
  }
  redirect("/account");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/");
}
