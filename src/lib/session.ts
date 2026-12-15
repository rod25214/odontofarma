import crypto from "node:crypto";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  picture: string | null;
}

export const sessionCookieName = "of_session";
export const sessionMaxAge = 60 * 60 * 24 * 30;

function secret() {
  return process.env.AUTH_SECRET || process.env.GOOGLE_CLIENT_SECRET || "odontofarma-dev-secret";
}

function sign(data: string) {
  return crypto.createHmac("sha256", secret()).update(data).digest("base64url");
}

export function createSessionToken(user: SessionUser) {
  const payload = Buffer.from(
    JSON.stringify({ ...user, exp: Math.floor(Date.now() / 1000) + sessionMaxAge })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): SessionUser | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data.exp !== "number" || data.exp < Math.floor(Date.now() / 1000)) return null;
    if (!data.id || !data.email) return null;
    return {
      id: String(data.id),
      email: String(data.email),
      name: String(data.name ?? ""),
      picture: data.picture ? String(data.picture) : null,
    };
  } catch {
    return null;
  }
}
