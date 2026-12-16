/** Where photos may come from. next.config.ts hands the same list to next/image. */
export const PHOTO_SOURCES = [
  { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
  // Public files in a Supabase Storage bucket.
  { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
] as const;

export function isPhotoUrl(value: string): boolean {
  const url = URL.parse(value);
  if (url?.protocol !== "https:" || url.port || url.username) return false;
  return (
    url.hostname === "images.unsplash.com" ||
    (/^[a-z0-9-]+\.supabase\.co$/.test(url.hostname) && url.pathname.startsWith("/storage/v1/object/public/"))
  );
}
