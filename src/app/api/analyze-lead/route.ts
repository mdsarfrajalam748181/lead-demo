import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { AnalyzeResponse, Lead } from "@/types";
import { createLead, findAgencyBySlug } from "@/lib/db";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/csrf";

class InputError extends Error {}

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MAX_FIELD_LENGTH = 2000;
const VALID_NICHES = ["Real Estate", "Dental Clinic", "Roofing / Home Services"] as const;

function validateInput(body: unknown): { name: string; contact: string; message: string; niche: string } {
  if (!body || typeof body !== "object") {
    throw new InputError("Invalid request body");
  }
  const { name, contact, message, niche } = body as Record<string, unknown>;
  if (typeof name !== "string" || name.trim().length === 0 || name.length > MAX_FIELD_LENGTH) {
    throw new InputError("Name is required and must be under 2000 characters");
  }
  if (typeof contact !== "string" || contact.trim().length === 0 || contact.length > MAX_FIELD_LENGTH) {
    throw new InputError("Contact is required and must be under 2000 characters");
  }
  if (typeof message !== "string" || message.trim().length === 0 || message.length > MAX_FIELD_LENGTH) {
    throw new InputError("Message is required and must be under 2000 characters");
  }
  if (typeof niche !== "string" || !VALID_NICHES.includes(niche as (typeof VALID_NICHES)[number])) {
    throw new InputError("Niche must be one of: Real Estate, Dental Clinic, Roofing / Home Services");
  }
  return { name: name.trim(), contact: contact.trim(), message: message.trim(), niche };
}

function getMockResponse(name: string, niche: string, message: string): AnalyzeResponse {
  const lowerMsg = message.toLowerCase();
  let status: "HOT" | "WARM" | "COLD" = "COLD";
  let reason = "";
  if (lowerMsg.includes("urgent") || lowerMsg.includes("asap") || lowerMsg.includes("today") || lowerMsg.includes("now") || lowerMsg.includes("sell") || lowerMsg.includes("replace") || lowerMsg.includes("damage")) {
    status = "HOT";
    reason = "Urgent language and immediate action keywords indicate a ready-to-buy lead.";
  } else if (lowerMsg.includes("interested") || lowerMsg.includes("looking") || lowerMsg.includes("need") || lowerMsg.includes("quote") || lowerMsg.includes("consultation")) {
    status = "WARM";
    reason = "Clear need expressed with research intent - good candidate for prompt follow-up.";
  } else {
    status = "COLD";
    reason = "Vague or exploratory inquiry - requires further qualification before active outreach.";
  }
  return {
    reply: `Hi ${name.split(" ")[0]}! Thank you for your interest in our ${niche} services. We have reviewed your enquiry and would love to help. A member of our team will reach out shortly.`,
    status,
    reason,
    followupDraft: `Hi ${name.split(" ")[0]}, following up on your ${niche} enquiry. We have great options tailored to your needs. Reply STOP to opt out.`,
  };
}

async function analyzeWithAI(name: string, contact: string, niche: string, message: string): Promise<AnalyzeResponse> {
  const prompt = `You are an AI lead qualification assistant. Analyze the following lead enquiry and respond with ONLY a valid JSON object (no markdown, no extra text):

{
  "reply": "A warm personalized 1-2 sentence reply",
  "status": "HOT | WARM | COLD",
  "reason": "A single concise sentence",
  "followupDraft": "A short follow-up SMS draft"
}

Lead:
- Name: ${name}
- Contact: ${contact}
- Niche: ${niche}
- Message: ${message}

Return ONLY the JSON object, nothing else.`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    temperature: 0.7,
    messages: [{ role: "user", content: prompt }],
  });

  const contentBlock = response.content[0];
  if (!contentBlock || contentBlock.type !== "text") {
    throw new Error("Unexpected response format from AI");
  }

  const raw = contentBlock.text.trim();
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("No JSON object found in AI response");
  }

  const parsed = JSON.parse(jsonMatch[0]) as Partial<AnalyzeResponse>;

  if (!parsed.reply || !parsed.status || !["HOT", "WARM", "COLD"].includes(parsed.status) || !parsed.reason || !parsed.followupDraft) {
    throw new Error("AI response missing required fields");
  }

  return parsed as AnalyzeResponse;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

async function sendLeadEmail(to: string | undefined, lead: Lead, agencyName?: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) return;
  const from = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
  const color = lead.status === "HOT" ? "#10b981" : lead.status === "WARM" ? "#f59e0b" : "#64748b";
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111827">
      <h2 style="margin:0 0 4px">New ${escapeHtml(lead.status)} Lead${agencyName ? ` — ${escapeHtml(agencyName)}` : ""}</h2>
      <p style="margin:0 0 16px;color:#6b7280;font-size:13px">A new enquiry was just submitted through your lead form.</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr><td style="padding:6px 0;color:#6b7280;width:110px">Name</td><td style="padding:6px 0"><strong>${escapeHtml(lead.name)}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#6b7280">Contact</td><td style="padding:6px 0">${escapeHtml(lead.contact)}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280">Niche</td><td style="padding:6px 0">${escapeHtml(lead.niche)}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280">Status</td><td style="padding:6px 0"><span style="background:${color};color:#fff;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:600">${escapeHtml(lead.status)}</span></td></tr>
        <tr><td style="padding:6px 0;color:#6b7280">Message</td><td style="padding:6px 0">${escapeHtml(lead.message)}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280">AI Summary</td><td style="padding:6px 0">${escapeHtml(lead.reason)}</td></tr>
      </table>
      <div style="margin-top:16px;padding:12px;background:#f3f4f6;border-radius:8px;font-size:14px">
        <strong>Drafted reply:</strong><br/>${escapeHtml(lead.reply)}
      </div>
      <div style="margin-top:12px;padding:12px;background:#f3f4f6;border-radius:8px;font-size:14px">
        <strong>Follow-up draft:</strong><br/>${escapeHtml(lead.followupDraft)}
      </div>
    </div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `New ${lead.status} lead: ${lead.name} (${lead.niche})`,
        html,
      }),
    });
    if (!res.ok) console.error("Resend email failed:", res.status, await res.text());
  } catch (error) {
    console.error("Resend email error:", error);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!rateLimit(`analyze:${clientIp(request)}`, 10, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  try {
    const body = await request.json();
    if (typeof (body as { website?: unknown }).website === "string" && (body as { website: string }).website.trim() !== "") {
      return NextResponse.json(
        { reply: "Thank you for your enquiry.", status: "COLD", reason: "Received.", followupDraft: "" },
        { status: 200 }
      );
    }
    const { name, contact, message, niche } = validateInput(body);
    const agencySlug = typeof (body as { agencySlug?: unknown }).agencySlug === "string"
      ? (body as { agencySlug: string }).agencySlug.trim().toLowerCase()
      : "";
    let result: AnalyzeResponse;
    if (process.env.ANTHROPIC_API_KEY) {
      result = await analyzeWithAI(name, contact, niche, message);
    } else {
      console.warn("ANTHROPIC_API_KEY not set - returning mock response for local testing");
      result = getMockResponse(name, niche, message);
      (result as AnalyzeResponse & { _mock?: boolean })._mock = true;
    }

    const lead: Lead = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      name,
      contact,
      niche,
      message,
      status: result.status,
      reason: result.reason,
      reply: result.reply,
      followupDraft: result.followupDraft,
      appointmentSlot: null,
      appointmentStatus: null,
      createdAt: new Date().toISOString(),
    };
    let agencyId: string | null = null;
    let agencyEmail: string | undefined = process.env.ADMIN_EMAIL;
    let agencyName: string | undefined;
    let bookingUrl: string | null = null;
    if (agencySlug) {
      try {
        const agency = await findAgencyBySlug(agencySlug);
        if (agency && !agency.isActive) {
          return NextResponse.json({ error: "This lead form is temporarily unavailable." }, { status: 403 });
        }
        agencyId = agency?.id ?? null;
        agencyEmail = agency?.email;
        agencyName = agency?.name;
        bookingUrl = agency?.bookingUrl && /^https?:\/\//i.test(agency.bookingUrl) ? agency.bookingUrl : null;
      } catch (dbError) {
        console.error("Agency lookup failed:", dbError);
      }
    }
    const envBooking = process.env.NEXT_PUBLIC_BOOKING_URL || null;
    bookingUrl = bookingUrl || (envBooking && /^https?:\/\//.test(envBooking) ? envBooking : null);

    let saved = false;
    try {
      await createLead(lead, agencyId);
      saved = true;
      await sendLeadEmail(agencyEmail, lead, agencyName);
    } catch (dbError) {
      console.error("Failed to persist lead:", dbError);
    }

    return NextResponse.json({ ...result, leadId: saved ? lead.id : null, bookingUrl }, { status: 200 });
  } catch (error) {
    console.error("Lead analysis error:", error);
    if (error instanceof InputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "An error occurred during lead analysis. Please try again." },
      { status: 400 }
    );
  }
}
