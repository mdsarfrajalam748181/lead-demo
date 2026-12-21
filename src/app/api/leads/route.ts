import { NextResponse } from "next/server";
import { listLeads } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(): Promise<NextResponse> {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "super-admin" && !session.agencyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const leads = await listLeads(session.role === "super-admin" ? undefined : session.agencyId!);
    return NextResponse.json({ leads });
  } catch (error) {
    console.error("Failed to list leads:", error);
    return NextResponse.json({ error: "Failed to load leads" }, { status: 500 });
  }
}
