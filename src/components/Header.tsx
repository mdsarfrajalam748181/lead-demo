"use client";

import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Brain, LogOut } from "lucide-react";

const navLinks = [
  { href: "/", label: "Lead Form", short: "Form" },
  { href: "/dashboard", label: "Dashboard", short: "Dashboard" },
];

type AuthState = { authenticated: boolean; email?: string; role?: string };

function BrandName() {
  const searchParams = useSearchParams();
  const [brand, setBrand] = useState<{ name: string; logoUrl: string | null }>({ name: "AI Lead Conversion", logoUrl: null });

  useEffect(() => {
    const slug = searchParams.get("agency");
    if (!slug) {
      setBrand({ name: "AI Lead Conversion", logoUrl: null });
      return;
    }
    fetch(`/api/agency-brand?slug=${encodeURIComponent(slug)}`)
      .then((res) => res.json())
      .then((data) => setBrand({
        name: typeof data.name === "string" && data.name ? data.name : "AI Lead Conversion",
        logoUrl: typeof data.logoUrl === "string" && data.logoUrl ? data.logoUrl : null,
      }))
      .catch(() => {});
  }, [searchParams]);

  return (
    <span className="flex items-center gap-2 min-w-0">
      {brand.logoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logoUrl} alt={brand.name} className="h-6 w-6 rounded object-contain bg-white/5 shrink-0" />
      )}
      <span className="hidden lg:inline text-sm text-slate-400 truncate">
        &middot; Powered by {brand.name}
      </span>
    </span>
  );
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [auth, setAuth] = useState<AuthState>({ authenticated: false });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => { if (!cancelled) setAuth(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuth({ authenticated: false });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-navy-600/60 bg-navy-900/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-14">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2 min-w-0 shrink">
            <Brain className="h-6 w-6 text-brand-500 shrink-0" />
            <span className="text-sm font-semibold text-white truncate hidden sm:inline">
              AI Lead Conversion System
            </span>
            <span className="text-sm font-semibold text-white truncate sm:hidden">
              AI Lead Conversion
            </span>
            <Suspense fallback={null}>
              <BrandName />
            </Suspense>
          </Link>

          {/* Navigation + auth */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <nav className="flex items-center gap-1" aria-label="Main navigation">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-2 sm:px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? "bg-indigo-600/20 text-brand-400"
                        : "text-slate-400 hover:text-white hover:bg-navy-600/40"
                    }`}
                  >
                    <span className="sm:hidden">{link.short}</span>
                    <span className="hidden sm:inline">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {auth.authenticated && (
              <div className="flex items-center gap-1.5 sm:gap-2 pl-1 sm:pl-2 border-l border-navy-600/60 min-w-0">
                {auth.role === "super-admin" && (
                  <span className="hidden md:inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-brand-300 border border-indigo-500/30">
                    Super Admin
                  </span>
                )}
                {auth.email && (
                  <span className="hidden xl:inline text-xs text-slate-400 max-w-[160px] truncate" title={auth.email}>
                    {auth.email}
                  </span>
                )}
                <button
                  onClick={handleLogout}
                  aria-label="Logout"
                  className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg border border-navy-600/60 text-slate-300 text-sm font-medium hover:bg-navy-700/50 hover:text-white transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
