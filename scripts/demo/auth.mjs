// Stands in for Supabase Auth. Accounts live in memory and vanish on exit.
import { createHmac, randomBytes, randomUUID } from "node:crypto";

const HOUR = 3600;
const secret = randomBytes(32);
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const signature = (text) => createHmac("sha256", secret).update(text).digest("base64url");
const now = () => Math.floor(Date.now() / 1000);

/** The claims of a token signed by this process, or null for a guest. */
export function readToken(authorization = "") {
  const [head, payload, signed] = authorization.replace(/^Bearer /, "").split(".");
  if (!signed || signature(`${head}.${payload}`) !== signed) return null;
  const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
  return claims.exp > now() ? claims : null;
}

const failure = (status, code, msg) => [status, { code, error_code: code, msg }];

export function createAuth(db) {
  const users = new Map();
  const refreshTokens = new Map();
  const recoveryTokens = new Map();

  const describe = (user) => ({
    id: user.id, email: user.email, aud: "authenticated", role: "authenticated",
    user_metadata: user.metadata, app_metadata: {}, created_at: user.createdAt,
  });

  function openSession(user) {
    const exp = now() + HOUR;
    const head = encode({ alg: "HS256", typ: "JWT" });
    const payload = encode({
      sub: user.id, email: user.email, role: "authenticated", aud: "authenticated",
      iat: now(), exp, session_id: randomUUID(),
    });
    const refreshToken = randomUUID();
    refreshTokens.set(refreshToken, user);
    return {
      access_token: `${head}.${payload}.${signature(`${head}.${payload}`)}`,
      token_type: "bearer", expires_in: HOUR, expires_at: exp,
      refresh_token: refreshToken, user: describe(user),
    };
  }

  async function createUser({ email, password, data = {} }) {
    const user = {
      id: randomUUID(), email: email.toLowerCase(), password, metadata: data,
      createdAt: new Date().toISOString(),
    };
    await db.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)", [user.id, user.email, data]);
    users.set(user.email, user);
    return user;
  }

  const routes = {
    async "POST /signup"({ body }) {
      if (users.has(body.email.toLowerCase())) return failure(422, "user_already_exists", "User already registered");
      return [200, openSession(await createUser(body))];
    },
    "POST /token"({ body, query }) {
      if (query.get("grant_type") === "refresh_token") {
        const user = refreshTokens.get(body.refresh_token);
        return user ? [200, openSession(user)] : failure(400, "refresh_token_not_found", "Invalid refresh token");
      }
      const user = users.get(body.email?.toLowerCase());
      return user && user.password === body.password
        ? [200, openSession(user)]
        : failure(400, "invalid_credentials", "Invalid login credentials");
    },
    "GET /user"({ user }) {
      return user ? [200, describe(user)] : failure(401, "bad_jwt", "Invalid token");
    },
    "PUT /user"({ user, body }) {
      if (!user) return failure(401, "bad_jwt", "Invalid token");
      if (body.password === user.password) return failure(422, "same_password", "Choose a different password");
      if (body.password) user.password = body.password;
      return [200, describe(user)];
    },
    // There is no mailer here, so the link from the email goes to the terminal.
    "POST /recover"({ body, query }) {
      const user = users.get(body.email.toLowerCase());
      if (user) {
        const token = randomUUID();
        recoveryTokens.set(token, user);
        const link = new URL(query.get("redirect_to"));
        link.searchParams.set("token_hash", token);
        link.searchParams.set("type", "recovery");
        console.log(`\n  Password reset link for ${user.email}:\n  ${link}\n`);
      }
      return [200, {}];
    },
    "POST /verify"({ body }) {
      const user = recoveryTokens.get(body.token_hash);
      if (!user) return failure(403, "otp_expired", "Link is invalid or has expired");
      recoveryTokens.delete(body.token_hash);
      return [200, openSession(user)];
    },
    "POST /logout": () => [204, null],
  };

  return {
    createUser,
    async handle({ method, path, query, body, claims }) {
      const route = routes[`${method} ${path}`];
      if (!route) return failure(404, "not_found", `The demo has no ${method} ${path}`);
      return route({ query, body, user: claims && users.get(claims.email) });
    },
  };
}
