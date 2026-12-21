"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Brain, Eye, EyeOff, Loader2, Sparkles, BellRing, ShieldCheck } from "lucide-react";

const BENEFITS = [
  { icon: Sparkles, title: "Instant AI Lead Qualification", desc: "Every enquiry scored HOT / WARM / COLD with a ready-to-send reply in seconds." },
  { icon: BellRing, title: "Real-Time Email Alerts", desc: "Your inbox gets notified the moment a new lead submits a form." },
  { icon: ShieldCheck, title: "Isolated Agency Dashboards", desc: "Each client sees only their own leads in a private, secure workspace." },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] grid lg:grid-cols-2">
      {/* Left: login form */}
      <div className="flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2.5 mb-8">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/15 border border-brand-600/30">
              <Brain className="h-5 w-5 text-brand-400" />
            </span>
            <span className="text-sm font-semibold text-white">AI Lead Conversion System</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1.5">Welcome back</h1>
          <p className="text-sm text-slate-400 mb-8">Sign in to your agency dashboard.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(null); }}
                placeholder="admin@agency.com"
                required
                autoFocus
                autoComplete="email"
                className="w-full h-11 px-3.5 rounded-lg bg-navy-700/40 border border-navy-600/60 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40 focus:border-brand-600/40 transition-shadow"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(null); }}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full h-11 pl-3.5 pr-11 rounded-lg bg-navy-700/40 border border-navy-600/60 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40 focus:border-brand-600/40 transition-shadow"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center justify-center w-11 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-500 disabled:bg-brand-600/50 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-lg shadow-brand-600/20 transition-colors"
            >
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" />Signing in...</> : "Sign In"}
            </button>
          </form>

          <p className="mt-8 text-xs text-slate-500 text-center">
            By signing in you agree to our{" "}
            <Link href="/privacy" className="text-slate-400 hover:text-white underline underline-offset-2">Privacy Policy</Link>
            {" "}and{" "}
            <Link href="/terms" className="text-slate-400 hover:text-white underline underline-offset-2">Terms of Service</Link>.
          </p>
        </div>
      </div>

      {/* Right: value panel (desktop only) */}
      <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-[#0B1120] via-[#0F1B33] to-[#1E1B4B] border-l border-navy-600/40 items-center justify-center p-12">
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl" aria-hidden="true" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize: "44px 44px" }}
          aria-hidden="true"
        />

        <div className="relative max-w-md w-full">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-3">AI Lead Conversion System</p>
          <h2 className="text-3xl font-bold text-white leading-tight mb-8">
            Turn every enquiry into a qualified, contacted lead.
          </h2>

          <ul className="space-y-6">
            {BENEFITS.map((b) => (
              <li key={b.title} className="flex gap-4">
                <span className="flex-shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 border border-white/10">
                  <b.icon className="h-5 w-5 text-brand-400" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{b.title}</p>
                  <p className="text-sm text-slate-400 leading-relaxed mt-0.5">{b.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-10 pt-6 border-t border-white/10 text-xs text-slate-500">
            Built for real-estate, dental, and home-service agencies.
          </p>
        </div>
      </div>
    </div>
  );
}
