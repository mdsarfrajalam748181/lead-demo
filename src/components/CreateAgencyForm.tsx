"use client";

import { useState, useEffect } from "react";
import { Building2, Loader2, CheckCircle2, Copy, Check, Pause, Play, Trash2, KeyRound } from "lucide-react";

type Agency = { id: string; name: string; email: string; slug: string; niche: string; isActive: boolean; bookingUrl?: string | null; logoUrl?: string | null };

const NICHES = ["Real Estate", "Dental Clinic", "Roofing / Home Services"];

export default function CreateAgencyForm() {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [slug, setSlug] = useState("");
  const [niche, setNiche] = useState(NICHES[0]);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Agency | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [resetId, setResetId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [bookingUrl, setBookingUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");

  async function loadAgencies() {
    const res = await fetch("/api/agencies");
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.agencies)) setAgencies(data.agencies);
  }

  useEffect(() => {
    loadAgencies();
  }, []);

  async function copyFormLink(agency: Agency) {
    const url = `${window.location.origin}/?agency=${agency.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(agency.id);
      setTimeout(() => setCopiedId((id) => (id === agency.id ? null : id)), 1500);
    } catch {
      // clipboard unavailable
    }
  }

  async function toggleActive(agency: Agency) {
    setBusyId(agency.id);
    try {
      await fetch(`/api/agencies/${agency.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !agency.isActive }),
      });
      await loadAgencies();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await fetch(`/api/agencies/${id}`, { method: "DELETE" });
      setConfirmDeleteId(null);
      await loadAgencies();
    } finally {
      setBusyId(null);
    }
  }

  async function handleResetPassword(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/agencies/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to reset password");
      } else {
        setError(null);
        setResetId(null);
        setNewPassword("");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreated(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/agencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, slug, niche, bookingUrl: bookingUrl || undefined, logoUrl: logoUrl || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create agency");
      } else {
        setCreated(data.agency);
        setName(""); setEmail(""); setPassword(""); setSlug(""); setBookingUrl(""); setLogoUrl("");
        loadAgencies();
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = "w-full px-3 py-2 rounded-lg bg-navy-700/40 border border-navy-600/60 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40";

  return (
    <div className="bg-navy-800/60 border border-navy-600/50 rounded-xl p-6 mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Building2 className="h-5 w-5 text-brand-400" />
        <h2 className="text-lg font-semibold text-white">Create Agency</h2>
        <span className="text-xs text-slate-500">Super-admin only</span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
        <div>
          <label htmlFor="agency-name" className="block text-xs font-medium text-slate-400 mb-1">Agency name</label>
          <input id="agency-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Acme Digital" required className={inputCls} />
        </div>
        <div>
          <label htmlFor="agency-email" className="block text-xs font-medium text-slate-400 mb-1">Login email</label>
          <input id="agency-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@acme.com" required className={inputCls} />
        </div>
        <div>
          <label htmlFor="agency-password" className="block text-xs font-medium text-slate-400 mb-1">Password</label>
          <input id="agency-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" minLength={8} required className={inputCls} />
        </div>
        <div>
          <label htmlFor="agency-slug" className="block text-xs font-medium text-slate-400 mb-1">URL slug</label>
          <input id="agency-slug" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder="acme-agency" required className={inputCls} />
        </div>
        <div>
          <label htmlFor="agency-niche" className="block text-xs font-medium text-slate-400 mb-1">Niche</label>
          <select id="agency-niche" value={niche} onChange={(e) => setNiche(e.target.value)} className={inputCls}>
            {NICHES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="agency-booking-url" className="block text-xs font-medium text-slate-400 mb-1">Booking URL <span className="text-slate-500">(optional)</span></label>
          <input id="agency-booking-url" type="url" value={bookingUrl} onChange={(e) => setBookingUrl(e.target.value)} placeholder="https://cal.com/acme" className={inputCls} />
        </div>
        <div>
          <label htmlFor="agency-logo-url" className="block text-xs font-medium text-slate-400 mb-1">Logo URL <span className="text-slate-500">(optional)</span></label>
          <input id="agency-logo-url" type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://.../logo.png" className={inputCls} />
        </div>
        <button type="submit" disabled={submitting} className="flex items-center justify-center gap-2 px-4 h-[38px] rounded-lg bg-brand-600 hover:bg-brand-500 disabled:bg-brand-600/50 text-white font-semibold text-sm">
          {submitting ? <><Loader2 className="h-4 w-4 animate-spin" />Creating...</> : "Create Agency"}
        </button>
      </form>

      {error && <p className="text-sm text-red-400 mt-3">{error}</p>}
      {created && (
        <p className="flex items-center gap-2 text-sm text-emerald-400 mt-3">
          <CheckCircle2 className="h-4 w-4" />
          Created {created.name} — capture page: <code className="text-emerald-300">/?agency={created.slug}</code>
        </p>
      )}

      {agencies.length > 0 && (
        <div className="mt-5 border-t border-navy-600/50 pt-4">
          <p className="text-xs font-medium text-slate-400 mb-2">Agencies ({agencies.length})</p>
          <ul className="space-y-2">
            {agencies.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-300 bg-navy-700/20 border border-navy-600/40 rounded-lg px-3 py-2">
                <span className="text-white font-medium">{a.name}</span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                  a.isActive
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                    : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                }`}>
                  {a.isActive ? "Active" : "Paused"}
                </span>
                <span className="text-slate-500">{a.email}</span>
                <code className="text-xs text-brand-400">/?agency={a.slug}</code>
                <span className="text-xs text-slate-500">{a.niche}</span>
                <span className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
                  <button
                    type="button"
                    onClick={() => copyFormLink(a)}
                    aria-label={`Copy lead form link for ${a.name}`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-navy-600/60 text-xs text-slate-300 hover:bg-navy-700/50 hover:text-white transition-colors"
                  >
                    {copiedId === a.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {copiedId === a.id ? "Copied" : "Copy Form Link"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(a)}
                    disabled={busyId === a.id}
                    aria-label={a.isActive ? `Pause ${a.name}` : `Activate ${a.name}`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-navy-600/60 text-xs text-slate-300 hover:bg-navy-700/50 hover:text-white transition-colors disabled:opacity-50"
                  >
                    {a.isActive ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    {a.isActive ? "Pause" : "Activate"}
                  </button>
                  {confirmDeleteId === a.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(a.id)}
                        disabled={busyId === a.id}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-600 hover:bg-red-500 text-xs text-white font-medium transition-colors disabled:opacity-50"
                      >
                        {busyId === a.id ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded-md border border-navy-600/60 text-xs text-slate-300 hover:bg-navy-700/50"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      {resetId === a.id ? (
                        <>
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password (min 8)"
                            minLength={8}
                            aria-label={`New password for ${a.name}`}
                            className="w-36 px-2 py-1 rounded-md bg-navy-700/40 border border-navy-600/60 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40"
                          />
                          <button
                            type="button"
                            onClick={() => handleResetPassword(a.id)}
                            disabled={busyId === a.id || newPassword.length < 8}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-brand-600 hover:bg-brand-500 text-xs text-white font-medium transition-colors disabled:opacity-50"
                          >
                            {busyId === a.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <KeyRound className="h-3 w-3" />}
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => { setResetId(null); setNewPassword(""); }}
                            className="px-2 py-1 rounded-md border border-navy-600/60 text-xs text-slate-300 hover:bg-navy-700/50"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setResetId(a.id)}
                          aria-label={`Reset password for ${a.name}`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-navy-600/60 text-xs text-slate-300 hover:bg-navy-700/50 hover:text-white transition-colors"
                        >
                          <KeyRound className="h-3 w-3" />
                          Reset Password
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(a.id)}
                        aria-label={`Delete ${a.name}`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-red-500/30 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
