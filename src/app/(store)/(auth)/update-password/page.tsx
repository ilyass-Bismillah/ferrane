import type { Metadata } from "next";
import { Suspense } from "react";
import { updatePassword } from "@/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { requireViewer } from "@/data/session";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function UpdatePasswordPage() {
  return <Suspense><UpdatePassword /></Suspense>;
}

async function UpdatePassword() {
  await requireViewer("/update-password");
  return (
    <AuthForm
      title="Choose a new password"
      action={updatePassword}
      submit="Save password"
      pending="Saving…"
      fields={[{ name: "password", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." }]}
    />
  );
}
