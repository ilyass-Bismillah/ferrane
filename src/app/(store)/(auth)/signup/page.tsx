import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signUp } from "@/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { safePath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage({ searchParams }: PageProps<"/signup">) {
  return <Suspense><SignUp searchParams={searchParams} /></Suspense>;
}

async function SignUp({ searchParams }: Pick<PageProps<"/signup">, "searchParams">) {
  const next = safePath((await searchParams).next);
  return (
    <AuthForm
      title="Create an account"
      action={signUp}
      next={next}
      submit="Create account"
      pending="Creating…"
      sent="Almost done. Open the confirmation link we sent to"
      fields={[
        { name: "fullName", label: "Full name", autoComplete: "name" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." },
      ]}
      footer={<p>Already have one? <Link href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link></p>}
    />
  );
}
