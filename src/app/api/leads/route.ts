import { NextResponse } from "next/server";
import { listLeads } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(): Promise<NextResponse> {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const leads = await listLeads();
    return NextResponse.json({ leads });
  } catch (error) {
    console.error("Failed to list leads:", error);
    return NextResponse.json({ error: "Failed to load leads" }, { status: 500 });
  }
}
