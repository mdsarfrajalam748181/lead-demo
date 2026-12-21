import { NextResponse } from "next/server";
import { deleteLead, updateLead } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await params;
    const body = (await request.json()) as { appointmentSlot?: string | null; appointmentStatus?: string | null };
    await updateLead(id, {
      appointmentSlot: typeof body.appointmentSlot === "string" || body.appointmentSlot === null ? body.appointmentSlot : undefined,
      appointmentStatus: typeof body.appointmentStatus === "string" || body.appointmentStatus === null ? body.appointmentStatus : undefined,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to update lead:", error);
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await params;
    await deleteLead(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete lead:", error);
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
