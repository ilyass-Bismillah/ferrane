import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordReset } from "@/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthForm
      title="Reset your password"
      action={requestPasswordReset}
      submit="Send the link"
      pending="Sending…"
      sent="If there is an account for this address, a reset link is on its way to"
      fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
      footer={<p><Link href="/login">Back to sign in</Link></p>}
    />
  );
}
