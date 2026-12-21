import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { signSession, safeEqual, SESSION_COOKIE, SESSION_TTL_MS } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request): Promise<NextResponse> {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  if (!email || !password || !secret) {
    return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
  }

  if (!rateLimit(`login:${clientIp(request)}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const { email: inputEmail, password: inputPassword } = body;

    if (typeof inputEmail !== "string" || typeof inputPassword !== "string" || inputEmail.trim().length === 0 || inputPassword.length === 0) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    if (!safeEqual(inputEmail, email) || !safeEqual(inputPassword, password)) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = signSession({ email, exp: Date.now() + SESSION_TTL_MS });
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
