"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { emailSchema, fieldErrors, signUpSchema } from "@/lib/validation";
import { profiles } from "@/stores/profile";

export function SignIn() {
  const router = useRouter();
  const toCheckout = useSearchParams().get("next") === "/checkout";
  const [errors, setErrors] = useState<Record<string, string>>({});
  const finish = () => toCheckout && router.push("/checkout");

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signUpSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (!profiles.create(parsed.data)) return setErrors({ email: "This email already has a profile here. Sign in instead." });
    finish();
  }

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = emailSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    if (!profiles.signIn(parsed.data.email)) return setErrors({ email: "No profile with this email in this browser." });
    finish();
  }

  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
      <div className="space-y-5">
        <h1 className="display text-4xl sm:text-5xl">Your account</h1>
        <p className="max-w-md text-lg text-muted-foreground">
          Save your addresses, follow your orders and check out without typing everything again.
        </p>
        <p className="max-w-md rounded-lg bg-muted px-4 py-3 text-sm">
          This is a demo shop, so there is no password. Your profile is saved in this browser only, and anyone using it can open it.
        </p>
      </div>
      <Tabs defaultValue="create" onValueChange={() => setErrors({})} className="max-w-md gap-6">
        <TabsList className="w-full group-data-horizontal/tabs:h-11">
          <TabsTrigger value="create" className="text-base">New here</TabsTrigger>
          <TabsTrigger value="sign-in" className="text-base">Sign in</TabsTrigger>
        </TabsList>
        <TabsContent value="create">
          <form onSubmit={create} noValidate className="space-y-5">
            <TextField id="create-name" name="full_name" label="Full name" autoComplete="name" error={errors.full_name} />
            <TextField id="create-email" name="email" type="email" label="Email" autoComplete="email" error={errors.email} />
            <Button type="submit" size="lg" className="w-full">Create profile</Button>
          </form>
        </TabsContent>
        <TabsContent value="sign-in">
          <form onSubmit={signIn} noValidate className="space-y-5">
            <TextField id="sign-in-email" name="email" type="email" label="Email" autoComplete="email" error={errors.email} />
            <Button type="submit" size="lg" className="w-full">Sign in</Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
