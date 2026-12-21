import { NextResponse } from "next/server";
import { setAgencyActive, deleteAgency } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const session = await requireAdmin();
  if (!session || session.role !== "super-admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const body = (await request.json()) as { isActive?: unknown };
    if (typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "isActive boolean is required" }, { status: 400 });
    }
    await setAgencyActive(id, body.isActive);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to update agency:", error);
    return NextResponse.json({ error: "Failed to update agency" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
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
