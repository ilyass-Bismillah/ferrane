"use server";

import { refresh } from "next/cache";
import { requireViewer } from "@/data/session";
import { createSessionClient } from "@/lib/supabase/server";
import { fieldErrors, profileSchema } from "@/lib/validation";

export type ProfileState = { errors?: Record<string, string>; message?: string; saved?: boolean; values?: Record<string, string> };

export async function updateProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const viewer = await requireViewer("/account");
  const values = { fullName: String(form.get("fullName") ?? ""), phone: String(form.get("phone") ?? "") };
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const supabase = await createSessionClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName, phone: parsed.data.phone })
    .eq("id", viewer.id);
  if (error) return { message: "Your details were not saved. Try again.", values };
  refresh();
  return { saved: true, values };
}
