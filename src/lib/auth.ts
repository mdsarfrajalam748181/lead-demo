import { createHmac, timingSafeEqual, randomBytes, scryptSync } from "node:crypto";
import { cookies } from "next/headers";

export type Role = "super-admin" | "agency";
export type SessionPayload = { role: Role; email: string; agencyId: string | null; exp: number };

const SESSION_SECRET = process.env.SESSION_SECRET;

function secret(): string {
  if (!SESSION_SECRET) throw new Error("SESSION_SECRET must be set");
  return SESSION_SECRET;
}

export function signSession(payload: SessionPayload): string {
  const data = JSON.stringify(payload);
  const sig = createHmac("sha256", secret()).update(data).digest("base64url");
  return `${Buffer.from(data).toString("base64url")}.${sig}`;
}

export function verifySession(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const data = Buffer.from(b64, "base64url").toString("utf8");
  const expected = createHmac("sha256", secret()).update(data).digest("base64url");
  const a = Buffer.from(sig, "base64url");
  const b = Buffer.from(expected, "base64url");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(data) as Partial<SessionPayload>;
    if (typeof payload.email !== "string" || typeof payload.exp !== "number") return null;
    if (payload.exp < Date.now()) return null;
    if (payload.role !== "super-admin" && payload.role !== "agency") return null;
    return { role: payload.role, email: payload.email, agencyId: payload.agencyId ?? null, exp: payload.exp };
  } catch {
    return null;
  }
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export const SESSION_COOKIE = "admin_session";
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export async function requireAdmin(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySession(token);
}
