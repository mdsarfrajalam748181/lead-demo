export type PipelineStatus = "New" | "Contacted" | "Booked" | "Won" | "Lost";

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
  appointmentAt?: string | null;
  appointmentStatus: string | null;
  pipelineStatus?: PipelineStatus;
  createdAt: string;
}

export interface AnalyzeResponse {
  reply: string;
  status: "HOT" | "WARM" | "COLD";
  reason: string;
  followupDraft: string;
  leadId?: string | null;
  bookingUrl?: string | null;
}
