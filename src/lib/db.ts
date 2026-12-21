import { neon } from "@neondatabase/serverless";
import type { Lead } from "@/types";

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
  appointment_status: string | null;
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
    appointmentStatus: r.appointment_status,
    createdAt: new Date(r.created_at).toISOString(),
  };
}

export async function listLeads(): Promise<Lead[]> {
  const rows = (await sql`SELECT * FROM leads ORDER BY created_at DESC`) as Row[];
  return rows.map(toLead);
}

export async function createLead(lead: Lead): Promise<void> {
  await sql`
    INSERT INTO leads (id, name, contact, niche, message, status, reason, reply, followup_draft, appointment_slot, appointment_status, created_at)
    VALUES (${lead.id}, ${lead.name}, ${lead.contact}, ${lead.niche}, ${lead.message}, ${lead.status}, ${lead.reason}, ${lead.reply}, ${lead.followupDraft}, ${lead.appointmentSlot}, ${lead.appointmentStatus}, ${lead.createdAt})
  `;
}

export async function deleteLead(id: string): Promise<void> {
  await sql`DELETE FROM leads WHERE id = ${id}`;
}

export async function updateLead(
  id: string,
  fields: { appointmentSlot?: string | null; appointmentStatus?: string | null }
): Promise<void> {
  await sql`
    UPDATE leads
    SET appointment_slot = COALESCE(${fields.appointmentSlot ?? null}, appointment_slot),
        appointment_status = COALESCE(${fields.appointmentStatus ?? null}, appointment_status)
    WHERE id = ${id}
  `;
}
