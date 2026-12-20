export interface Lead {
  id: string;
  name: string;
  contact: string;
  niche: string;
  message: string;
  status: "HOT" | "WARM" | "COLD";
  reason: string;
  reply: string;
  followupDraft: string;
  appointmentSlot: string | null;
  appointmentStatus: string | null;
  createdAt: string;
}

export interface AnalyzeResponse {
  reply: string;
  status: "HOT" | "WARM" | "COLD";
  reason: string;
  followupDraft: string;
}
