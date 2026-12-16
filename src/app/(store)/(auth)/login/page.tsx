import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signIn } from "@/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { safePath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return <Suspense><Login searchParams={searchParams} /></Suspense>;
}

async function Login({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const params = await searchParams;
  const next = safePath(params.next);
  return (
    <>
      {params.error === "link" && (
        <p role="alert" className="mb-8 border-l-2 border-destructive pl-3 text-sm text-destructive">
          That link has expired or was already used. Sign in, or request a new one.
        </p>
      )}
      <AuthForm
        title="Sign in"
        action={signIn}
        next={next}
        submit="Sign in"
        pending="Signing in…"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
        footer={
          <>
            <p><Link href="/forgot-password">Forgot your password?</Link></p>
            <p>New here? <Link href={`/signup?next=${encodeURIComponent(next)}`}>Create an account</Link></p>
          </>
        }
      />
    </>
  );
}
