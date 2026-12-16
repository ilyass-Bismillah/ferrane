import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { createSessionClient } from "@/lib/supabase/server";

export type Viewer = {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  isAdmin: boolean;
};

/** The signed-in visitor, or null. Runs at most once per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createSessionClient();
  // getClaims verifies the token's signature; getSession would trust the cookie.
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, role")
    .eq("id", data.claims.sub)
    .maybeSingle();
  if (!profile) return null;

  return {
    id: data.claims.sub,
    email: data.claims.email ?? "",
    fullName: profile.full_name,
    phone: profile.phone,
    isAdmin: profile.role === "admin",
  };
});

export async function requireViewer(returnTo: string): Promise<Viewer> {
  return (await getViewer()) ?? redirect(`/login?next=${encodeURIComponent(returnTo)}`);
}

/** Non-admins get a 404, so the admin area does not advertise itself. */
export async function requireAdmin(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) notFound();
  return viewer;
}
