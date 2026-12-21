import { NextResponse } from "next/server";
import { deleteLead, updateLead } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { isSameOrigin } from "@/lib/csrf";
import type { PipelineStatus } from "@/types";

const PIPELINE_STATUSES: PipelineStatus[] = ["New", "Contacted", "Booked", "Won", "Lost"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session || (session.role !== "super-admin" && !session.agencyId)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await params;
    const body = (await request.json()) as {
      appointmentSlot?: string | null;
      appointmentStatus?: string | null;
      pipelineStatus?: unknown;
    };
    if (body.pipelineStatus !== undefined && !PIPELINE_STATUSES.includes(body.pipelineStatus as PipelineStatus)) {
      return NextResponse.json({ error: "Invalid pipeline status" }, { status: 400 });
    }
    await updateLead(
      id,
      {
        appointmentSlot: typeof body.appointmentSlot === "string" || body.appointmentSlot === null ? body.appointmentSlot : undefined,
        appointmentStatus: typeof body.appointmentStatus === "string" || body.appointmentStatus === null ? body.appointmentStatus : undefined,
        pipelineStatus: body.pipelineStatus as PipelineStatus | undefined,
      },
      session.role === "super-admin" ? undefined : session.agencyId!
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to update lead:", error);
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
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
  if (!session || (session.role !== "super-admin" && !session.agencyId)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await params;
    await deleteLead(id, session.role === "super-admin" ? undefined : session.agencyId!);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete lead:", error);
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
