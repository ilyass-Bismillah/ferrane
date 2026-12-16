import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

// Lets Node follow the "@/…" imports of the app.
const src = new URL("src/", pathToFileURL(`${process.cwd()}/`));
registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`${specifier.slice(2)}.ts`, src).href : specifier, context),
});

const saved = new Map();
globalThis.localStorage = {
  getItem: (key) => saved.get(key) ?? null,
  setItem: (key, value) => void saved.set(key, String(value)),
  removeItem: (key) => void saved.delete(key),
};
