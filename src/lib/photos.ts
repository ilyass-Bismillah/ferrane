/** Where photos may come from. next.config.ts hands this to next/image. */
export const PHOTO_HOST = "images.unsplash.com";

export function isPhotoUrl(value: string): boolean {
  const url = URL.parse(value);
  return url?.protocol === "https:" && url.host === PHOTO_HOST && !url.username;
}
