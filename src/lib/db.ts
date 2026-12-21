import { neon } from "@neondatabase/serverless";
import { randomUUID } from "node:crypto";
import type { Lead, PipelineStatus } from "@/types";

const sql = neon(process.env.DATABASE_URL ?? "postgres://localhost/db");

type Row = {
  id: string;
  name: string;
  contact: string;
  niche: string;
  message: string;
  status: string;
  reason: string;
  reply: string;
  followup_draft: string;
  appointment_slot: string | null;
  appointment_at: string | null;
  appointment_status: string | null;
  pipeline_status: string;
  created_at: string;
};

export type Agency = {
  id: string;
  name: string;
  email: string;
  slug: string;
  niche: string;
  isActive: boolean;
  bookingUrl: string | null;
  logoUrl: string | null;
  createdAt: string;
};

type AgencyRow = {
  id: string;
  name: string;
  email: string;
  password_hash?: string;
  slug: string;
  niche: string;
  is_active: boolean;
  booking_url: string | null;
  logo_url: string | null;
  created_at: string;
};

function toLead(r: Row): Lead {
  return {
    id: r.id,
    name: r.name,
    contact: r.contact,
    niche: r.niche,
    message: r.message,
    status: r.status as Lead["status"],
    reason: r.reason,
    reply: r.reply,
    followupDraft: r.followup_draft,
    appointmentSlot: r.appointment_slot,
    appointmentAt: r.appointment_at ? new Date(r.appointment_at).toISOString() : null,
    appointmentStatus: r.appointment_status,
    pipelineStatus: r.pipeline_status as PipelineStatus,
    createdAt: new Date(r.created_at).toISOString(),
  };
}

function toAgency(r: AgencyRow): Agency {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    slug: r.slug,
    niche: r.niche,
    isActive: r.is_active,
    bookingUrl: r.booking_url,
    logoUrl: r.logo_url,
    createdAt: new Date(r.created_at).toISOString(),
  };
}

export async function listLeads(agencyId?: string): Promise<Lead[]> {
  const rows = (agencyId
    ? await sql`SELECT * FROM leads WHERE agency_id = ${agencyId} ORDER BY created_at DESC`
    : await sql`SELECT * FROM leads ORDER BY created_at DESC`) as Row[];
  return rows.map(toLead);
}

export async function createLead(lead: Lead, agencyId: string | null): Promise<void> {
  await sql`
    INSERT INTO leads (id, name, contact, niche, message, status, reason, reply, followup_draft, appointment_slot, appointment_status, created_at, agency_id)
    VALUES (${lead.id}, ${lead.name}, ${lead.contact}, ${lead.niche}, ${lead.message}, ${lead.status}, ${lead.reason}, ${lead.reply}, ${lead.followupDraft}, ${lead.appointmentSlot}, ${lead.appointmentStatus}, ${lead.createdAt}, ${agencyId})
  `;
}

export async function bookLead(id: string, slot: string, appointmentAt: string): Promise<boolean> {
  const rows = (await sql`
    UPDATE leads
    SET appointment_slot = ${slot},
        appointment_at = ${appointmentAt},
        appointment_status = 'confirmed',
        pipeline_status = 'Booked'
    WHERE id = ${id}
    RETURNING id
  `) as { id: string }[];
  return rows.length > 0;
}

export async function deleteLead(id: string, agencyId?: string): Promise<void> {
  if (agencyId) {
    await sql`DELETE FROM leads WHERE id = ${id} AND agency_id = ${agencyId}`;
  } else {
    await sql`DELETE FROM leads WHERE id = ${id}`;
  }
}

export async function updateLead(
  id: string,
  fields: { appointmentSlot?: string | null; appointmentStatus?: string | null; pipelineStatus?: PipelineStatus },
  agencyId?: string
): Promise<void> {
  if (agencyId) {
    await sql`
      UPDATE leads
      SET appointment_slot = COALESCE(${fields.appointmentSlot ?? null}, appointment_slot),
          appointment_status = COALESCE(${fields.appointmentStatus ?? null}, appointment_status),
          pipeline_status = COALESCE(${fields.pipelineStatus ?? null}, pipeline_status)
      WHERE id = ${id} AND agency_id = ${agencyId}
    `;
  } else {
    await sql`
      UPDATE leads
      SET appointment_slot = COALESCE(${fields.appointmentSlot ?? null}, appointment_slot),
          appointment_status = COALESCE(${fields.appointmentStatus ?? null}, appointment_status),
          pipeline_status = COALESCE(${fields.pipelineStatus ?? null}, pipeline_status)
      WHERE id = ${id}
    `;
  }
}

export async function listAgencies(): Promise<Agency[]> {
  const rows = (await sql`SELECT id, name, email, slug, niche, is_active, booking_url, logo_url, created_at FROM agencies ORDER BY created_at DESC`) as AgencyRow[];
  return rows.map(toAgency);
}

export async function findAgencyByEmail(email: string): Promise<(Agency & { passwordHash: string }) | null> {
  const rows = (await sql`SELECT * FROM agencies WHERE lower(email) = lower(${email}) LIMIT 1`) as AgencyRow[];
  const r = rows[0];
  return r ? { ...toAgency(r), passwordHash: r.password_hash ?? "" } : null;
}

export async function findAgencyBySlug(slug: string): Promise<Agency | null> {
  const rows = (await sql`SELECT id, name, email, slug, niche, is_active, booking_url, logo_url, created_at FROM agencies WHERE slug = ${slug} LIMIT 1`) as AgencyRow[];
  return rows[0] ? toAgency(rows[0]) : null;
}

export async function createAgency(input: {
  name: string;
  email: string;
  passwordHash: string;
  slug: string;
  niche: string;
  bookingUrl: string | null;
  logoUrl: string | null;
}): Promise<Agency> {
  const id = randomUUID();
  const rows = (await sql`
    INSERT INTO agencies (id, name, email, password_hash, slug, niche, booking_url, logo_url)
    VALUES (${id}, ${input.name}, ${input.email}, ${input.passwordHash}, ${input.slug}, ${input.niche}, ${input.bookingUrl}, ${input.logoUrl})
    RETURNING id, name, email, slug, niche, is_active, booking_url, logo_url, created_at
  `) as AgencyRow[];
  return toAgency(rows[0]);
}

export async function setAgencyActive(id: string, isActive: boolean): Promise<void> {
  await sql`UPDATE agencies SET is_active = ${isActive} WHERE id = ${id}`;
}

export async function setAgencyPassword(id: string, passwordHash: string): Promise<void> {
  await sql`UPDATE agencies SET password_hash = ${passwordHash} WHERE id = ${id}`;
}

export async function deleteAgency(id: string): Promise<void> {
  await sql`DELETE FROM agencies WHERE id = ${id}`;
}
