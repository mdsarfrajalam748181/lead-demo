"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Brain } from "lucide-react";

const navLinks = [
  { href: "/", label: "Lead Form" },
  { href: "/dashboard", label: "Agency Dashboard" },
];

function BrandName() {
  const searchParams = useSearchParams();
  const [brand, setBrand] = useState("AI Lead Conversion");

  useEffect(() => {
    const slug = searchParams.get("agency");
    if (!slug) return;
    fetch(`/api/agency-brand?slug=${encodeURIComponent(slug)}`)
      .then((res) => res.json())
      .then((data) => { if (data.name) setBrand(data.name); })
      .catch(() => {});
  }, [searchParams]);

  return (
    <span className="text-sm text-slate-400 mx-2">
      &middot; Powered by {brand}
    </span>
  );
}

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-navy-600/60 bg-navy-900/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* White-label branding */}
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-brand-500" />
            <div className="hidden sm:block">
              <span className="text-sm font-semibold text-white">
                AI Lead Conversion System
              </span>
              <Suspense fallback={<span className="text-sm text-slate-400 mx-2">&middot; Powered by AI Lead Conversion</span>}>
                <BrandName />
              </Suspense>
            </div>
            <div className="sm:hidden">
              <span className="text-sm font-semibold text-white">
                AI Lead Conversion
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-indigo-600/20 text-brand-400"
                      : "text-slate-400 hover:text-white hover:bg-navy-600/40"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
