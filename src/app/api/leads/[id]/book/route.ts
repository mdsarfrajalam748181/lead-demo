import { NextResponse } from "next/server";
import { bookLead } from "@/lib/db";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/csrf";

const TIME_SLOTS = [
  "09:00 AM", "10:00 AM", "11:00 AM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM",
];

function nextSlotDate(slot: string): Date {
  const match = slot.match(/^(\d{2}):(\d{2}) (AM|PM)$/);
  const now = new Date();
  const d = new Date(now);
  if (match) {
    let hours = Number(match[1]) % 12;
    if (match[3] === "PM") hours += 12;
    d.setHours(hours, Number(match[2]), 0, 0);
    if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
  }
  return d;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!rateLimit(`book:${clientIp(request)}`, 10, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  try {
    const { id } = await params;
    const body = (await request.json()) as { slot?: unknown };
    const slot = typeof body.slot === "string" ? body.slot.trim() : "";
    if (!TIME_SLOTS.includes(slot)) {
      return NextResponse.json({ error: "Invalid time slot" }, { status: 400 });
    }
    const appointmentAt = nextSlotDate(slot).toISOString();
    const ok = await bookLead(id, slot, appointmentAt);
    if (!ok) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, appointmentSlot: slot, appointmentAt });
  } catch (error) {
    console.error("Failed to book appointment:", error);
    return NextResponse.json({ error: "Failed to book appointment" }, { status: 500 });
  }
}
