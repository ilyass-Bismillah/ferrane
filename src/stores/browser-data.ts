const PREFIX = "halfwave.";
const keys = () => Object.keys(localStorage).filter((key) => key.startsWith(PREFIX));

function read(key: string): unknown {
  const value = localStorage.getItem(key);
  try {
    return JSON.parse(value ?? "null");
  } catch {
    return value;
  }
}

/** Everything the shop has saved here, as readable JSON. */
export const exportData = () => JSON.stringify(Object.fromEntries(keys().map((key) => [key, read(key)])), null, 2);

/** Removes it all and starts over from a fresh page. */
export function clearData() {
  keys().forEach((key) => localStorage.removeItem(key));
  // A full load on purpose: the stores still hold the old data in memory.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/");
}
