import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";

export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ authenticated: false });
  }

  const payload = verifySession(token);
  if (!payload) {
    cookieStore.delete(SESSION_COOKIE);
    return NextResponse.json({ authenticated: false });
  }

  return NextResponse.json({ authenticated: true, email: payload.email, role: payload.role, agencyId: payload.agencyId });
}
