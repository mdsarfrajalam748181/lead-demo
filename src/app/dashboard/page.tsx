"use client";

import { useState, useEffect } from "react";
import { Lock, LayoutDashboard } from "lucide-react";
import LeadTable from "@/components/LeadTable";

const PIN = process.env.NEXT_PUBLIC_DASHBOARD_PIN || "1234";

export default function DashboardPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      if (sessionStorage.getItem("dashboard-unlocked") === "1") setUnlocked(true);
    } catch {}
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pin === PIN) {
      setUnlocked(true);
      try { sessionStorage.setItem("dashboard-unlocked", "1"); } catch {}
      setError(false);
    } else {
      setError(true);
    }
  }

  if (!mounted) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <div className="h-8 w-32 bg-navy-700 rounded animate-pulse" />
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4">
        <form onSubmit={handleSubmit} className="w-full max-w-sm bg-navy-800/60 border border-navy-600/50 rounded-xl p-8 space-y-6">
          <div className="flex items-center justify-center gap-2">
            <Lock className="h-5 w-5 text-brand-400" />
            <h1 className="text-xl font-semibold text-white">Agency Dashboard</h1>
          </div>
          <p className="text-sm text-slate-400 text-center">Enter the PIN to access the dashboard.</p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={20}
            value={pin}
            onChange={(e) => { setPin(e.target.value); setError(false); }}
            placeholder="PIN"
            autoFocus
            className="w-full px-4 py-3 rounded-lg bg-navy-700/40 border border-navy-600/60 text-white text-center text-2xl tracking-widest placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40 focus:border-brand-600/40"
          />
          {error && <p className="text-sm text-red-400 text-center">Incorrect PIN. Please try again.</p>}
          <button type="submit" className="w-full py-3 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm">
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div className="flex items-center gap-2 mb-2">
          <LayoutDashboard className="h-5 w-5 text-brand-400" />
          <span className="text-sm font-medium text-brand-400">Agency Dashboard</span>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Lead Management</h1>
        <p className="text-slate-400 mb-8">
          View and manage all leads from the demo. The 4 synthetic demo leads are always shown.
        </p>
        <LeadTable />
      </section>
    </div>
  );
}

