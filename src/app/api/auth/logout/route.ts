import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth";
import { isSameOrigin } from "@/lib/csrf";

export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  (await cookies()).delete(SESSION_COOKIE);
  return NextResponse.json({ authenticated: false });
}
