"use client";

import { useState, useEffect } from "react";
import { Trash2, User, Clock, MessageSquare } from "lucide-react";
import type { Lead } from "@/types";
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

function isSynth(id: string): boolean {
  return id.startsWith("synth-");
}

export default function LeadTable({ defaultShowDemo = false }: { defaultShowDemo?: boolean }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDemo, setShowDemo] = useState(defaultShowDemo);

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

  const userLeads = leads.filter((l) => !isSynth(l.id));
  const demoCount = leads.length - userLeads.length;
  const visibleLeads = showDemo ? leads : userLeads;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Lead Dashboard</h2>
          <p className="text-sm text-slate-400 mt-1">
            {userLeads.length} submitted leads{demoCount > 0 ? ` (${demoCount} demo)` : ""}
          </p>
        </div>
        <button
          onClick={() => setShowDemo((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-navy-600/60 text-slate-300 text-sm font-medium hover:bg-navy-700/50 hover:text-white transition-colors"
        >
          {showDemo ? "Hide Demo Leads" : "Show Demo Leads"}
        </button>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-navy-800/60 border border-navy-600/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-600/50">
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Name</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Niche</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">AI Summary / Reply</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Appointment</th>
                <th className="text-right px-4 py-3 text-slate-400 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {visibleLeads.map((lead) => {
                const statusConfig = STATUS_CONFIG[lead.status] || STATUS_CONFIG.COLD;
                const synth = isSynth(lead.id);
                return (
                  <tr key={lead.id} className="border-b border-navy-600/50 hover:bg-navy-700/20">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-slate-500" />
                        <div>
                          <p className="text-white font-medium flex items-center gap-2">
                            {lead.name}
                            {synth && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/30">
                                Demo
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
                      <div className="max-w-xs">
                        <p className="text-slate-200 text-xs leading-relaxed">{lead.reply}</p>
                        <p className="text-slate-500 text-xs mt-1 italic">{lead.reason}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {lead.appointmentSlot ? (
                        <div className="flex items-center gap-1 text-hot">
                          <Clock className="h-3 w-3" />
                          <span className="text-xs">{lead.appointmentSlot}</span>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-xs">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!synth && (
                        <button
                          onClick={() => handleDelete(lead.id)}
                          className="inline-flex items-center justify-center p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
                          aria-label="Delete lead"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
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
          const synth = isSynth(lead.id);
          return (
            <div key={lead.id} className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-white font-medium flex items-center gap-2">
                      {lead.name}
                      {synth && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/30">
                          Demo
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">{lead.contact}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${`${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}`}>
                  {statusConfig.label}
                </span>
              </div>
              <div className="text-sm text-slate-400">
                <span className="text-slate-500">Niche:</span> {lead.niche}
              </div>
              <div className="bg-navy-700/40 rounded-lg p-3">
                <p className="text-xs text-slate-200 leading-relaxed">{lead.reply}</p>
                <p className="text-xs text-slate-500 mt-1 italic">{lead.reason}</p>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="text-slate-500 flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  {lead.niche}
                </div>
                <div className={`flex items-center gap-1 ${lead.appointmentSlot ? "text-hot" : "text-slate-500"}`}>
                  <Clock className="h-3 w-3" />
                  {lead.appointmentSlot || "No appointment"}
                </div>
              </div>
              {!synth && (
                <button
                  onClick={() => handleDelete(lead.id)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              )}
            </div>
          );
        })}
      </div>

      {visibleLeads.length === 0 && (
        <div className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-8 text-center">
          <p className="text-slate-400">No leads yet. Submit an enquiry from the Live Demo page.</p>
        </div>
      )}
    </div>
  );
}
