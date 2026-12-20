import { Lead } from "@/types";

const STORAGE_KEY = "lead-demo-user-leads";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getUserLeads(): Lead[] {
  if (!isBrowser()) return [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: Lead[] = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l) =>
        typeof l === "object" &&
        typeof l.id === "string" &&
        typeof l.name === "string" &&
        typeof l.contact === "string" &&
        typeof l.niche === "string" &&
        typeof l.message === "string" &&
        ["HOT", "WARM", "COLD"].includes(l.status) &&
        typeof l.reason === "string" &&
        typeof l.reply === "string" &&
        typeof l.followupDraft === "string"
    );
  } catch {
    console.error("Failed to read leads from localStorage");
    return [];
  }
}

export function saveUserLead(lead: Lead): void {
  if (!isBrowser()) return;

  try {
    const existing = getUserLeads();
    existing.unshift(lead);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {
    console.error("Failed to save lead to localStorage");
  }
}

export function clearUserLeads(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    console.error("Failed to clear leads from localStorage");
  }
}

export function getSynthLeads(): Lead[] {
  const now = new Date().toISOString();

  return [
    {
      id: "synth-1",
      name: "Sarah Mitchell",
      contact: "sarah.mitchell@email.com",
      niche: "Real Estate",
      message: "Looking to sell my 3-bed house in Austin within 60 days. Need help with staging and listing strategy.",
      status: "HOT",
      reason: "Clear timeline (60 days), specific property type, and stated need for professional services indicate high intent.",
      reply:
        "Hi Sarah! Thank you for reaching out. We have helped over 200 sellers in the Austin area close within their target timeline. Let's schedule a free 30-minute consultation this week to discuss your staging and listing strategy.",
      followupDraft:
        "Hi Sarah, following up on your house-selling inquiry. We'd love to help you get top dollar for your Austin property. Our recent clients averaged 98% of listing price. Can we book you in for a quick chat? Reply STOP to opt out.",
      appointmentSlot: null,
      appointmentStatus: null,
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: "synth-2",
      name: "James O'Brien",
      contact: "james.obrien@email.com",
      niche: "Dental Clinic",
      message: "Interested in dental implants. Do you accept insurance? How soon can I get a consultation?",
      status: "WARM",
      reason: "Specific procedure interest and insurance inquiry show research phase — strong candidate if nurtured promptly.",
      reply:
        "Hi James! Great questions. Yes, we accept most major dental insurance plans for implants. We have next-week consultation slots available. Would you like us to check your coverage and book you in?",
      followupDraft:
        "Hi James, just checking in on your dental implant inquiry. We now have earlier slots available this week. Let us know if you'd like to secure a consultation. Reply STOP to opt out.",
      appointmentSlot: null,
      appointmentStatus: null,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: "synth-3",
      name: "Maria Gonzalez",
      contact: "maria.g@gmail.com",
      niche: "Roofing / Home Services",
      message: "Need a roof replacement quote. My shingles are curling after the recent storm.",
      status: "HOT",
      reason: "Immediate need triggered by storm damage; high-urgency replacement decision with clear property damage context.",
      reply:
        "Hi Maria! Storm damage is our specialty. We offer free, no-obligation roof inspections and can often work directly with your insurance company. We're currently running a storm-relief discount — can we get someone out within 48 hours?",
      followupDraft:
        "Hi Maria, following up on your roof replacement request. We've seen extensive storm damage in your area and want to ensure you're covered before it worsens. Free inspection available this week. Reply STOP to opt out.",
      appointmentSlot: null,
      appointmentStatus: null,
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      id: "synth-4",
      name: "David Chen",
      contact: "dchen@techstartup.io",
      niche: "Real Estate",
      message: "Maybe interested in commercial space. What areas do you cover?",
      status: "COLD",
      reason:
        "Vague interest ('maybe') with no timeline, property details, or clear intent — needs further qualification before active outreach.",
      reply:
        "Hi David! We cover commercial real estate across the entire metro area. To help us find the perfect space for you, could you share your preferred location, budget range, and timeline? We'd be happy to send over a curated list.",
      followupDraft:
        "Hi David, just touching base on your commercial space inquiry. We recently added some excellent new listings that might match your needs. Let us know if you'd like to explore further. Reply STOP to opt out.",
      appointmentSlot: null,
      appointmentStatus: null,
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
  ];
}

export function getAllLeads(): Lead[] {
  const userLeads = getUserLeads();
  const synthLeads = getSynthLeads();
  return [...userLeads, ...synthLeads];
}
