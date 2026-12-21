"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-navy-800/60 border border-navy-600/50 rounded-xl p-8 space-y-6">
        <div className="flex items-center justify-center gap-2">
          <Lock className="h-5 w-5 text-brand-400" />
          <h1 className="text-xl font-semibold text-white">Agency Dashboard</h1>
        </div>
        <p className="text-sm text-slate-400 text-center">Sign in with your admin credentials.</p>
        <div className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-400 mb-1">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(null); }}
              placeholder="admin@agency.com"
              required
              autoFocus
              className="w-full px-3 py-2.5 rounded-lg bg-navy-700/40 border border-navy-600/60 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40 focus:border-brand-600/40"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-400 mb-1">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(null); }}
              placeholder="••••••••"
              required
              className="w-full px-3 py-2.5 rounded-lg bg-navy-700/40 border border-navy-600/60 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40 focus:border-brand-600/40"
            />
          </div>
        </div>
        {error && <p className="text-sm text-red-400 text-center">{error}</p>}
        <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-brand-600 hover:bg-brand-500 disabled:bg-brand-600/50 disabled:cursor-not-allowed text-white font-semibold text-sm">
          {submitting ? <><Loader2 className="h-4 w-4 animate-spin" />Signing in...</> : "Sign In"}
        </button>
      </form>
    </div>
  );
}
