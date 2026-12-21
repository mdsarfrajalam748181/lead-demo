"use client";

import { useState, useEffect } from "react";
import { Building2, Loader2, CheckCircle2 } from "lucide-react";

type Agency = { id: string; name: string; email: string; slug: string; niche: string };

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

  async function loadAgencies() {
    const res = await fetch("/api/agencies");
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.agencies)) setAgencies(data.agencies);
  }

  useEffect(() => {
    loadAgencies();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreated(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/agencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, slug, niche }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create agency");
      } else {
        setCreated(data.agency);
        setName(""); setEmail(""); setPassword(""); setSlug("");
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

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Agency name" required className={inputCls} />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Login email" required className={inputCls} />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8 chars)" minLength={8} required className={inputCls} />
        <input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder="URL slug (e.g. acme-agency)" required className={inputCls} />
        <select value={niche} onChange={(e) => setNiche(e.target.value)} className={inputCls}>
          {NICHES.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <button type="submit" disabled={submitting} className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 disabled:bg-brand-600/50 text-white font-semibold text-sm">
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
          <ul className="space-y-1">
            {agencies.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-3 text-sm text-slate-300">
                <span className="text-white font-medium">{a.name}</span>
                <span className="text-slate-500">{a.email}</span>
                <code className="text-xs text-brand-400">/?agency={a.slug}</code>
                <span className="text-xs text-slate-500">{a.niche}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
