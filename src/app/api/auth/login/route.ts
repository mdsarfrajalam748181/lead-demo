import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { signSession, safeEqual, verifyPassword, SESSION_COOKIE, SESSION_TTL_MS, type SessionPayload } from "@/lib/auth";
import { rateLimit, isLimited, clientIp } from "@/lib/rate-limit";
import { findAgencyByEmail } from "@/lib/db";
import { isSameOrigin } from "@/lib/csrf";

export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  if (!adminEmail || !adminPassword || !secret) {
    return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
  }

  const failKey = `login-fail:${clientIp(request)}`;
  if (isLimited(failKey, 10)) {
    return NextResponse.json({ error: "Too many failed attempts. Try again later." }, { status: 429 });
  }

  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const { email: inputEmail, password: inputPassword } = body;

    if (typeof inputEmail !== "string" || typeof inputPassword !== "string" || inputEmail.trim().length === 0 || inputPassword.length === 0) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const email = inputEmail.trim();
    let session: Omit<SessionPayload, "exp"> | null = null;

    if (safeEqual(email, adminEmail) && safeEqual(inputPassword, adminPassword)) {
      session = { role: "super-admin", email: adminEmail, agencyId: null };
    } else {
      let agency: Awaited<ReturnType<typeof findAgencyByEmail>> = null;
      try {
        agency = await findAgencyByEmail(email);
      } catch (dbError) {
        console.error("Agency lookup failed:", dbError);
      }
      if (agency && verifyPassword(inputPassword, agency.passwordHash)) {
        if (!agency.isActive) {
          rateLimit(failKey, 10, 15 * 60_000);
          return NextResponse.json({ error: "This account is paused. Please contact support." }, { status: 403 });
        }
        session = { role: "agency", email: agency.email, agencyId: agency.id };
      }
    }

    if (!session) {
      rateLimit(failKey, 10, 15 * 60_000);
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = signSession({ ...session, exp: Date.now() + SESSION_TTL_MS });
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_TTL_MS / 1000,
      path: "/",
    });

    return NextResponse.json({ authenticated: true });
  } catch {
    return NextResponse.json({ error: "An error occurred during login" }, { status: 400 });
  }
}
