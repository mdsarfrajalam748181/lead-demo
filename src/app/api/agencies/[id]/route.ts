import { NextResponse } from "next/server";
import { setAgencyActive, setAgencyPassword, deleteAgency } from "@/lib/db";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { isSameOrigin } from "@/lib/csrf";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session || session.role !== "super-admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const body = (await request.json()) as { isActive?: unknown; newPassword?: unknown };
    const hasActive = body.isActive !== undefined;
    const hasPassword = body.newPassword !== undefined;
    if (!hasActive && !hasPassword) {
      return NextResponse.json({ error: "Provide isActive or newPassword" }, { status: 400 });
    }
    if (hasActive && typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "isActive must be a boolean" }, { status: 400 });
    }
    if (hasPassword && (typeof body.newPassword !== "string" || body.newPassword.length < 8)) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }
    if (hasActive) await setAgencyActive(id, body.isActive as boolean);
    if (hasPassword) await setAgencyPassword(id, hashPassword(body.newPassword as string));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to update agency:", error);
    return NextResponse.json({ error: "Failed to update agency" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session || session.role !== "super-admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    await deleteAgency(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete agency:", error);
    return NextResponse.json({ error: "Failed to delete agency" }, { status: 500 });
  }
}
