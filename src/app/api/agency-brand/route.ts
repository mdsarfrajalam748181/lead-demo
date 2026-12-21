import { NextResponse } from "next/server";
import { findAgencyBySlug } from "@/lib/db";

export async function GET(request: Request): Promise<NextResponse> {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!slug) return NextResponse.json({ name: "AI Lead Conversion" });
  try {
    const agency = await findAgencyBySlug(slug);
    return NextResponse.json({ name: agency?.name ?? "AI Lead Conversion" });
  } catch (error) {
    console.error("Agency brand lookup failed:", error);
    return NextResponse.json({ name: "AI Lead Conversion" });
  }
}
