import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";
import { safePath } from "@/lib/safe-path";

/**
 * Landing point for confirmation and recovery emails. Handles the default
 * Supabase templates (`code`) and custom ones that send a `token_hash`, which
 * also work when the email is opened on another device.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const supabase = await createSessionClient();

  let verified = false;
  if (code) {
    verified = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash) {
    const type = (params.get("type") ?? "email") as EmailOtpType;
    verified = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  }
  redirect(verified ? safePath(params.get("next")) : "/login?error=link");
}
