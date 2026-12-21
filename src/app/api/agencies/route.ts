import { NextResponse } from "next/server";
import { listAgencies, createAgency, findAgencyByEmail } from "@/lib/db";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { isSameOrigin } from "@/lib/csrf";

const VALID_NICHES = ["Real Estate", "Dental Clinic", "Roofing / Home Services"];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const URL_RE = /^https?:\/\/\S+$/;

function optionalUrl(value: unknown): string | null | undefined {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (trimmed === "") return null;
  return URL_RE.test(trimmed) ? trimmed : undefined;
}

export async function GET(): Promise<NextResponse> {
  const session = await requireAdmin();
  if (!session || session.role !== "super-admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const agencies = await listAgencies();
    return NextResponse.json({ agencies });
  } catch (error) {
    console.error("Failed to list agencies:", error);
    return NextResponse.json({ error: "Failed to load agencies" }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session || session.role !== "super-admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const niche = typeof body.niche === "string" ? body.niche : "";
    const bookingUrl = optionalUrl(body.bookingUrl);
    const logoUrl = optionalUrl(body.logoUrl);

    if (bookingUrl === undefined || logoUrl === undefined) {
      return NextResponse.json({ error: "Booking URL and Logo URL must start with http:// or https://" }, { status: 400 });
    }

    if (!name || !email || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Valid name and email are required" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }
    if (!SLUG_RE.test(slug)) {
      return NextResponse.json({ error: "Slug must be lowercase letters, numbers, or dashes" }, { status: 400 });
    }
    if (!VALID_NICHES.includes(niche)) {
      return NextResponse.json({ error: "Invalid niche" }, { status: 400 });
    }

    if (await findAgencyByEmail(email)) {
      return NextResponse.json({ error: "An agency with this email already exists" }, { status: 409 });
    }

    const agency = await createAgency({ name, email, passwordHash: hashPassword(password), slug, niche, bookingUrl, logoUrl });
    return NextResponse.json({ agency }, { status: 201 });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === "23505") {
      return NextResponse.json({ error: "Email or slug already exists" }, { status: 409 });
    }
    console.error("Failed to create agency:", error);
    return NextResponse.json({ error: "Failed to create agency" }, { status: 500 });
  }
}
