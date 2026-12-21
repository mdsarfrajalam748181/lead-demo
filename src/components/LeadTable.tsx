"use client";

import { useState, useEffect } from "react";
import { Trash2, User, Clock, MessageSquare, Copy, Check, Mail, MessageCircle, Search, Download } from "lucide-react";
import type { Lead, PipelineStatus } from "@/types";
import { getSynthLeads } from "@/lib/storage";

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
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

type StatusFilter = "ALL" | Lead["status"];
const FILTERS: StatusFilter[] = ["ALL", "HOT", "WARM", "COLD"];
const PIPELINE_STATUSES: PipelineStatus[] = ["New", "Contacted", "Booked", "Won", "Lost"];

function isSample(id: string): boolean {
  return id.startsWith("synth-");
}

function digitsOnly(contact: string): string {
  return contact.replace(/\D/g, "");
}

function mailtoHref(lead: Lead): string {
  return `mailto:${lead.contact}?subject=${encodeURIComponent(`Re: Your ${lead.niche} enquiry`)}&body=${encodeURIComponent(lead.reply)}`;
}

function waHref(lead: Lead): string {
  return `https://wa.me/${digitsOnly(lead.contact)}?text=${encodeURIComponent(lead.reply)}`;
}

export default function LeadTable({ defaultShowSamples = false }: { defaultShowSamples?: boolean }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSamples, setShowSamples] = useState(defaultShowSamples);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function loadLeads() {
    try {
      const res = await fetch("/api/leads");
      const data = await res.json();
      const dbLeads: Lead[] = res.ok && Array.isArray(data.leads) ? data.leads : [];
      const all = [...dbLeads, ...getSynthLeads()];
      setLeads(all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  async function handleDelete(id: string) {
    await fetch(`/api/leads/${id}`, { method: "DELETE" });
    loadLeads();
  }

  async function handlePipeline(id: string, pipelineStatus: PipelineStatus) {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, pipelineStatus } : l)));
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pipelineStatus }),
    });
  }

  function handleCopyReply(lead: Lead) {
    navigator.clipboard.writeText(lead.reply).then(() => {
      setCopiedId(lead.id);
      setTimeout(() => setCopiedId((id) => (id === lead.id ? null : id)), 1200);
    }).catch(() => {});
  }

  if (loading) {
    return (
      <div className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-navy-700/50 rounded w-1/4" />
          <div className="h-64 bg-navy-700/50 rounded" />
        </div>
      </div>
    );
  }

  const userLeads = leads.filter((l) => !isSample(l.id));
  const sampleCount = leads.length - userLeads.length;
  const scopedLeads = showSamples ? leads : userLeads;
  const q = query.trim().toLowerCase();
  const visibleLeads = scopedLeads
    .filter((l) => statusFilter === "ALL" || l.status === statusFilter)
    .filter((l) => !q || [l.name, l.contact, l.message].some((f) => f.toLowerCase().includes(q)));

  function exportCsv() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const headers = ["Name", "Contact", "Niche", "AI Score", "Pipeline", "Message", "AI Summary", "Reply", "Follow-up Draft", "Created At"];
    const rows = visibleLeads.map((l) => [
      l.name, l.contact, l.niche, l.status, l.pipelineStatus ?? "New", l.message, l.reason, l.reply, l.followupDraft, l.createdAt,
    ].map((v) => esc(String(v))).join(","));
    const csv = [headers.map(esc).join(","), ...rows].join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const kpis = [
    { label: "Total Leads", value: scopedLeads.length, cls: "text-white" },
    { label: "HOT", value: scopedLeads.filter((l) => l.status === "HOT").length, cls: "text-rose-400" },
    { label: "WARM", value: scopedLeads.filter((l) => l.status === "WARM").length, cls: "text-amber-400" },
    { label: "COLD", value: scopedLeads.filter((l) => l.status === "COLD").length, cls: "text-sky-400" },
  ];

  const bookedOrWon = scopedLeads.filter((l) => l.pipelineStatus === "Booked" || l.pipelineStatus === "Won").length;
  const conversionRate = scopedLeads.length > 0 ? Math.round((bookedOrWon / scopedLeads.length) * 100) : 0;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const last7Days = scopedLeads.filter((l) => new Date(l.createdAt).getTime() >= weekAgo).length;

  const pipelineSelectCls = "px-2 py-1 rounded-md bg-navy-700/40 border border-navy-600/60 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-600/40 disabled:opacity-50";

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{k.label}</p>
            <p className={`mt-1 text-2xl font-bold ${k.cls}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Conversion analytics bar */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-slate-400 -mt-3" aria-label="Conversion analytics">
        <span>
          Conversion Rate (Booked + Won):{" "}
          <strong className="text-emerald-400">{conversionRate}%</strong>
        </span>
        <span>
          Leads (Last 7 Days):{" "}
          <strong className="text-white">{last7Days}</strong>
        </span>
      </div>

      {/* Header + Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Lead Dashboard</h2>
          <p className="text-sm text-slate-400 mt-1">
            {userLeads.length} submitted leads{sampleCount > 0 ? ` (${sampleCount} sample)` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, contact, message..."
              aria-label="Search leads"
              className="w-full sm:w-60 h-9 pl-8 pr-3 rounded-lg bg-navy-700/40 border border-navy-600/60 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40"
            />
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-navy-600/60 p-1" role="group" aria-label="Filter leads by status">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                aria-pressed={statusFilter === f}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  statusFilter === f
                    ? "bg-indigo-600/25 text-brand-300"
                    : "text-slate-400 hover:text-white hover:bg-navy-700/50"
                }`}
              >
                {f === "ALL" ? "All" : f}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowSamples((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-navy-600/60 text-slate-300 text-sm font-medium hover:bg-navy-700/50 hover:text-white transition-colors"
          >
            {showSamples ? "Hide Sample Leads" : "Show Sample Leads"}
          </button>
          <button
            onClick={exportCsv}
            disabled={visibleLeads.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-navy-600/60 text-slate-300 text-sm font-medium hover:bg-navy-700/50 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-navy-800/60 border border-navy-600/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-600/50">
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Name</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Niche</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">AI Score</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Pipeline</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">AI Summary / Reply</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleLeads.map((lead) => {
                const statusConfig = STATUS_CONFIG[lead.status] || STATUS_CONFIG.COLD;
                const sample = isSample(lead.id);
                const isEmail = lead.contact.includes("@");
                const hasPhone = !isEmail && digitsOnly(lead.contact).length >= 7;
                return (
                  <tr key={lead.id} className="border-b border-navy-600/50 hover:bg-navy-700/20">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-slate-500" />
                        <div>
                          <p className="text-white font-medium flex items-center gap-2">
                            {lead.name}
                            {sample && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/30">
                                Sample
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500">{lead.contact}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-200">{lead.niche}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${`${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}`}>
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={lead.pipelineStatus ?? "New"}
                        onChange={(e) => handlePipeline(lead.id, e.target.value as PipelineStatus)}
                        disabled={sample}
                        aria-label={`Pipeline status for ${lead.name}`}
                        className={pipelineSelectCls}
                      >
                        {PIPELINE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="max-w-xs">
                        <p className="text-slate-300 text-xs leading-relaxed break-words">
                          <span className="text-slate-500">Message:</span> {lead.message}
                        </p>
                        <p className="text-slate-200 text-xs leading-relaxed mt-1">{lead.reply}</p>
                        <p className="text-slate-500 text-xs mt-1 italic">{lead.reason}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleCopyReply(lead)}
                          aria-label={`Copy reply for ${lead.name}`}
                          title="Copy Reply"
                          className="inline-flex items-center justify-center p-1.5 rounded-md border border-navy-600/60 text-slate-300 hover:bg-navy-700/50 hover:text-white transition-colors"
                        >
                          {copiedId === lead.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                        {isEmail && (
                          <a
                            href={mailtoHref(lead)}
                            aria-label={`Email ${lead.name}`}
                            title="Email"
                            className="inline-flex items-center justify-center p-1.5 rounded-md border border-navy-600/60 text-slate-300 hover:bg-navy-700/50 hover:text-white transition-colors"
                          >
                            <Mail className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {hasPhone && (
                          <a
                            href={waHref(lead)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`WhatsApp ${lead.name}`}
                            title="WhatsApp"
                            className="inline-flex items-center justify-center p-1.5 rounded-md border border-navy-600/60 text-slate-300 hover:bg-navy-700/50 hover:text-white transition-colors"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {lead.appointmentSlot && (
                          <span className="inline-flex items-center gap-1 text-hot ml-1">
                            <Clock className="h-3 w-3" />
                            <span className="text-xs">{lead.appointmentSlot}</span>
                          </span>
                        )}
                        {!sample && (
                          <button
                            onClick={() => handleDelete(lead.id)}
                            aria-label="Delete lead"
                            title="Delete"
                            className="inline-flex items-center justify-center p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {visibleLeads.map((lead) => {
          const statusConfig = STATUS_CONFIG[lead.status] || STATUS_CONFIG.COLD;
          const sample = isSample(lead.id);
          const isEmail = lead.contact.includes("@");
          const hasPhone = !isEmail && digitsOnly(lead.contact).length >= 7;
          return (
            <div key={lead.id} className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <User className="h-4 w-4 text-slate-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-white font-medium flex flex-wrap items-center gap-2">
                      {lead.name}
                      {sample && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/30">
                          Sample
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 break-all">{lead.contact}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border shrink-0 ${`${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}`}>
                  {statusConfig.label}
                </span>
              </div>
              <div className="text-sm text-slate-400 flex items-center gap-2">
                <MessageSquare className="h-3 w-3 text-slate-500" />
                <span><span className="text-slate-500">Niche:</span> {lead.niche}</span>
              </div>
              <div className="bg-navy-700/40 rounded-lg p-3">
                <p className="text-xs text-slate-300 leading-relaxed break-words">
                  <span className="text-slate-500">Message:</span> {lead.message}
                </p>
                <p className="text-xs text-slate-200 leading-relaxed mt-1">{lead.reply}</p>
                <p className="text-xs text-slate-500 mt-1 italic">{lead.reason}</p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor={`pipeline-${lead.id}`} className="text-xs text-slate-500">Pipeline:</label>
                <select
                  id={`pipeline-${lead.id}`}
                  value={lead.pipelineStatus ?? "New"}
                  onChange={(e) => handlePipeline(lead.id, e.target.value as PipelineStatus)}
                  disabled={sample}
                  className={pipelineSelectCls}
                >
                  {PIPELINE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {lead.appointmentSlot && (
                  <span className="inline-flex items-center gap-1 text-hot ml-auto text-xs">
                    <Clock className="h-3 w-3" />
                    {lead.appointmentSlot}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleCopyReply(lead)}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-navy-600/60 text-slate-300 text-xs font-medium hover:bg-navy-700/50"
                >
                  {copiedId === lead.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedId === lead.id ? "Copied" : "Copy Reply"}
                </button>
                {isEmail ? (
                  <a
                    href={mailtoHref(lead)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-navy-600/60 text-slate-300 text-xs font-medium hover:bg-navy-700/50"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </a>
                ) : hasPhone ? (
                  <a
                    href={waHref(lead)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-navy-600/60 text-slate-300 text-xs font-medium hover:bg-navy-700/50"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                ) : (
                  <span />
                )}
                {!sample ? (
                  <button
                    onClick={() => handleDelete(lead.id)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-red-500/30 text-red-400 text-xs font-medium hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                ) : (
                  <span />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {visibleLeads.length === 0 && (
        <div className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-8 text-center">
          <p className="text-slate-400">
            {q
              ? `No leads match "${query.trim()}".`
              : statusFilter === "ALL"
                ? "No leads yet. Submit an enquiry from the Lead Form page."
                : `No ${statusFilter} leads match this filter.`}
          </p>
        </div>
      )}
    </div>
  );
}
