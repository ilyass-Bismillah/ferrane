import "server-only";
import { z } from "zod";

const schema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(20),
});

/**
 * The database is only ever reached from the server, so none of these are
 * `NEXT_PUBLIC_`. Read lazily so the error appears where it is useful.
 */
export function supabaseEnv() {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const names = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Missing or invalid environment variables: ${names}. See .env.example.`);
  }
  return { url: parsed.data.SUPABASE_URL, key: parsed.data.SUPABASE_PUBLISHABLE_KEY };
}

/** Public address of the site, used in email links, the sitemap and metadata. */
export function siteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}
