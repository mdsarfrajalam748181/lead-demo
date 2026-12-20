"use client";

import { useState, useEffect } from "react";
import { Loader2, Send, AlertTriangle, CheckCircle2, Copy, Check } from "lucide-react";
import type { AnalyzeResponse } from "@/types";

const NICHES = ["Real Estate", "Dental Clinic", "Roofing / Home Services"] as const;

const NICHE_PLACEHOLDERS: Record<string, { message: string; contactLabel: string; contactPlaceholder: string }> = {
  "Real Estate": {
    message: "e.g., Looking to sell my 3-bed house in Austin within 60 days...",
    contactLabel: "Phone / Email",
    contactPlaceholder: "Your phone number or email address",
  },
  "Dental Clinic": {
    message: "e.g., Interested in dental implants. Do you accept insurance?",
    contactLabel: "Phone / Email",
    contactPlaceholder: "Your phone number or email address",
  },
  "Roofing / Home Services": {
    message: "e.g., Need a roof replacement quote after the recent storm...",
    contactLabel: "Phone / Email",
    contactPlaceholder: "Your phone number or email address",
  },
};

const TIME_SLOTS = [
  "09:00 AM", "10:00 AM", "11:00 AM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM",
];

const STATUS_CONFIG: Record<AnalyzeResponse["status"], { label: string; bg: string; text: string; border: string }> = {
  HOT: {
    label: "HOT Lead",
    bg: "bg-hot-bg",
    text: "text-hot",
    border: "border-hot-border",
  },
  WARM: {
    label: "WARM Lead",
    bg: "bg-warm-bg",
    text: "text-warm",
    border: "border-warm-border",
  },
  COLD: {
    label: "COLD Lead",
    bg: "bg-slate-500/10",
    text: "text-slate-400",
    border: "border-slate-500/30",
  },
};

export default function LeadForm() {
  const [niche, setNiche] = useState<string>("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [appointmentConfirmed, setAppointmentConfirmed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { setIsMounted(true); }, []);

  const placeholder = niche ? NICHE_PLACEHOLDERS[niche] : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!niche) {
      setError("Please select a niche first.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/analyze-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, message, niche }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Analysis failed. Please try again.");
      }

      setResult(data);

      const lead = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        name,
        contact,
        niche,
        message,
        status: data.status,
        reason: data.reason,
        reply: data.reply,
        followupDraft: data.followupDraft,
        appointmentSlot: null,
        appointmentStatus: null,
        createdAt: new Date().toISOString(),
      };

      try {
        const existing = JSON.parse(localStorage.getItem("lead-demo-user-leads") || "[]");
        existing.unshift(lead);
        localStorage.setItem("lead-demo-user-leads", JSON.stringify(existing));
      } catch {
        // localStorage unavailable
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBookAppointment() {
    setAppointmentConfirmed(true);
  }

  function resetForm() {
    setResult(null); setAppointmentConfirmed(false); setError(null);
    setName(""); setContact(""); setMessage(""); setCopied(false);
  }
  function handleCopy(text: string) {
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1200); });
  }

  if (!isMounted) {
    return (
      <div className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-6 space-y-4">
        <div className="h-8 bg-navy-700/50 rounded w-1/3" />
        <div className="h-12 bg-navy-700/50 rounded" />
        <div className="h-12 bg-navy-700/50 rounded" />
        <div className="h-24 bg-navy-700/50 rounded" />
      </div>
    );
  }

  if (result) {
    const statusConfig = STATUS_CONFIG[result.status];

    return (
      <div className="animate-fade-in space-y-6">
        <div className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-hot" />
            AI Analysis Complete
            {(result as AnalyzeResponse & { _mock?: boolean })._mock && (
              <span className="ml-2 px-2 py-0.5 rounded text-xs bg-warm-bg text-warm border border-warm-border">
                Mock Response (no API key)
              </span>
            )}
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Instant Personalized AI Reply</h3>
            <div className="bg-brand-600/10 border border-brand-600/20 rounded-lg p-4">
              <p className="text-brand-100 text-sm leading-relaxed">{result.reply}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Lead Classification</h3>
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold border ${`${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}`}>
                {statusConfig.label}
              </span>
              <span className="text-sm text-slate-400">{result.reason}</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-slate-400">Ready-to-send Follow-up Draft</h3>
              <button
                onClick={() => handleCopy(result.followupDraft)}
                className={`flex items-center gap-1 text-xs px-2 py-1 rounded border border-navy-600/60 text-slate-400 hover:text-white hover:border-brand-600/40 ${copied ? "text-hot border-hot-border" : ""}`}
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div className={`bg-navy-700/40 border border-navy-600/30 rounded-lg p-4 transition-all duration-300 ${copied ? "opacity-50 scale-[0.98]" : ""}`}>
              <p className="text-slate-300 text-sm leading-relaxed font-mono">{result.followupDraft}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">
              Demo: Book Appointment
              <span className="text-xs text-slate-500 ml-2">(This is a demonstration only)</span>
            </h3>
            {!appointmentConfirmed ? (
              <div className="space-y-2">
                <p className="text-xs text-slate-500">Select a time slot to simulate a booking:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      onClick={handleBookAppointment}
                      className="animate-confirm px-3 py-2 rounded-lg text-sm border border-navy-600/60 text-slate-300 hover:bg-navy-700/50 hover:border-brand-600/40"
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="animate-confirm bg-hot-bg border border-hot-border rounded-lg p-4">
                <div className="flex items-center gap-2 text-hot">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">Demo-Only Confirmation</span>
                </div>
                <p className="text-sm text-hot/80 mt-1">
                  This is a demonstration. No real appointment, SMS, or email was sent.
                </p>
              </div>
            )}
          </div>

          <button
            onClick={resetForm}
            className="w-full py-2.5 rounded-lg border border-navy-600/60 text-slate-300 text-sm font-medium hover:bg-navy-700/50 transition-colors"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-6 space-y-6">
      <h2 className="text-xl font-semibold text-white">Lead Enquiry</h2>

      <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">
          Select Niche <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {NICHES.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => { setNiche(n); setError(null); }}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                niche === n
                  ? "bg-brand-600/15 border-brand-600/40 text-brand-300"
                  : "bg-navy-700/40 border-navy-600/50 text-slate-400 hover:bg-navy-700/50 hover:text-slate-300"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-400 mb-1">
              Name <span className="text-red-400">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Smith"
              required
              disabled={isSubmitting}
              className="w-full px-3 py-2.5 rounded-lg bg-navy-700/50 border border-navy-600/60 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/40 focus:border-brand-600/40 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="contact" className="block text-sm font-medium text-slate-400 mb-1">
              {placeholder?.contactLabel || "Phone / Email"} <span className="text-red-400">*</span>
            </label>
            <input
              id="contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={placeholder?.contactPlaceholder || "Your phone number or email address"}
              required
              disabled={isSubmitting}
              className="w-full px-3 py-2.5 rounded-lg bg-navy-700/50 border border-navy-600/60 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/40 focus:border-brand-600/40 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-slate-400 mb-1">
            Message <span className="text-red-400">*</span>
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={placeholder?.message || "Tell us about your enquiry..."}
            required
            rows={4}
            disabled={isSubmitting}
            className="w-full px-3 py-2.5 rounded-lg bg-navy-700/50 border border-navy-600/60 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/40 focus:border-brand-600/40 disabled:opacity-50 disabled:cursor-not-allowed resize-none"
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
            <AlertTriangle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !niche}
          className="animate-confirm w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-brand-600 hover:bg-brand-500 active:bg-brand-700 disabled:bg-brand-600/50 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-lg shadow-brand-600/20 hover:shadow-brand-500/30"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analysing Lead...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Analyse Lead
            </>
          )}
        </button>
      </form>

      <div className="flex items-start gap-2 p-3 rounded-lg bg-warm-bg border border-warm-border">
        <AlertTriangle className="h-4 w-4 text-warm mt-0.5 flex-shrink-0" />
        <p className="text-xs text-amber-300/80 leading-relaxed">
          <strong>Demo Environment Notice:</strong> This is a demonstration system. Do not submit
          real sensitive client data, personal information, or confidential business details. All
          data is stored locally in your browser for demonstration purposes only.
        </p>
      </div>
    </div>
  );
}
