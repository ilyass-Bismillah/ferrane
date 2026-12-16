/** Only same-site paths may be used as a post-login destination. */
export function safePath(value: unknown, fallback = "/account"): string {
  if (typeof value !== "string" || !/^\/(?![/\\])/.test(value)) return fallback;
  const url = new URL(value, "http://internal");
  return url.origin === "http://internal" ? url.pathname + url.search : fallback;
}
