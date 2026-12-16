// Runs the store without a Supabase project: `npm run demo`.
// The app itself is unchanged. It talks to a small local server that answers
// like Supabase, backed by an in-memory Postgres with the real migration.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { createAuth, readToken } from "./auth.mjs";
import { createDatabase } from "./database.mjs";
import { createRest } from "./rest.mjs";

const admin = { email: "admin@halfwave.test", password: "demo-admin", data: { full_name: "Demo Admin" } };
const port = process.env.PORT ?? "3000";

const db = await createDatabase();
// Derive finish ids from the SKU, so a cart in the browser survives a restart.
await db.exec(`
  update public.product_variants
  set id = overlay(overlay(md5(sku) placing '4' from 13) placing '8' from 17)::uuid
`);
const auth = createAuth(db);
const rest = createRest(db);
const { id } = await auth.createUser(admin);
await db.query("update public.profiles set role = 'admin' where id = $1", [id]);

async function respond(request) {
  const url = new URL(request.url, "http://localhost");
  let raw = "";
  for await (const chunk of request) raw += chunk;
  const call = {
    method: request.method,
    path: url.pathname.replace(/^\/(auth|rest)\/v1/, ""),
    query: url.searchParams,
    body: raw ? JSON.parse(raw) : {},
    headers: request.headers,
    claims: readToken(request.headers.authorization),
  };
  return url.pathname.startsWith("/auth/v1/") ? auth.handle(call) : rest(call);
}

const server = createServer(async (request, response) => {
  let result;
  try {
    result = await respond(request);
  } catch (error) {
    // Postgres errors carry a code and are part of the app's normal flow.
    if (!error.code) console.error("[demo]", request.method, request.url, error);
    result = [error.code === "42501" ? 403 : 400, {
      code: error.code ?? "DEMO", message: error.message, details: error.detail ?? null, hint: error.hint ?? null,
    }];
  }
  const [status, payload, headers] = result;
  response.writeHead(status, { "Content-Type": "application/json", ...headers });
  response.end(status === 204 ? undefined : JSON.stringify(payload));
});

server.listen(0, "127.0.0.1", () => {
  console.log(`
  Demo mode: no Supabase needed. Everything resets when you stop it.
  Admin sign-in: ${admin.email} / ${admin.password}
`);
  const next = fileURLToPath(new URL("../../node_modules/next/dist/bin/next", import.meta.url));
  const app = spawn(process.execPath, [next, "dev", "-p", port], {
    stdio: "inherit",
    env: {
      ...process.env,
      SUPABASE_URL: `http://127.0.0.1:${server.address().port}`,
      SUPABASE_PUBLISHABLE_KEY: "sb_publishable_local_demo",
      SITE_URL: `http://localhost:${port}`,
    },
  });
  app.on("exit", (code) => process.exit(code ?? 0));
  // Ctrl+C reaches both processes; wait for Next.js to close first.
  process.on("SIGINT", () => {});
  process.on("SIGTERM", () => app.kill());
});
