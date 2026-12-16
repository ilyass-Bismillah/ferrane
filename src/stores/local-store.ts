import { useSyncExternalStore } from "react";
import type { z } from "zod";

/**
 * One value in localStorage, shared by every component that uses it and by other
 * tabs. Saved data that does not fit `schema` is ignored instead of breaking the
 * page, so a key can be read safely after the shape changes.
 */
export function createStore<T>(key: string, schema: z.ZodType<T>, empty: T) {
  const listeners = new Set<() => void>();
  let value: T | undefined;
  // False once a write has failed, when memory knows more than storage.
  let isSaved = true;

  function load(): T {
    try {
      const text = localStorage.getItem(key);
      const parsed = text === null ? null : schema.safeParse(JSON.parse(text));
      return parsed?.success ? parsed.data : empty;
    } catch {
      return empty;
    }
  }

  const get = () => (value ??= load());

  function set(change: (current: T) => T) {
    // Another tab may have written since this one last read.
    value = change(isSaved ? load() : get());
    try {
      localStorage.setItem(key, JSON.stringify(value));
      isSaved = true;
    } catch {
      // Storage is full or blocked. The value lasts until the tab closes.
      isSaved = false;
    }
    listeners.forEach((notify) => notify());
  }

  function subscribe(notify: () => void) {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key && event.key !== null) return;
      value = load();
      notify();
    };
    listeners.add(notify);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(notify);
      window.removeEventListener("storage", onStorage);
    };
  }

  /** The server and the first render see `empty`; the saved value follows at once. */
  const useValue = () => useSyncExternalStore(subscribe, get, () => empty);

  return { get, set, useValue };
}

const never = () => () => {};

/** False on the server and during hydration, when saved data is not known yet. */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);

/** Today as YYYY-MM-DD, or null until the page runs in the browser. */
export const useToday = () =>
  useSyncExternalStore(never, () => new Date().toISOString().slice(0, 10), () => null);
