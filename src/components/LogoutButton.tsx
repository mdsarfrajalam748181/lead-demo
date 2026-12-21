"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button onClick={handleLogout} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-navy-600/60 text-slate-300 text-sm font-medium hover:bg-navy-700/50 hover:text-white transition-colors">
      <LogOut className="h-4 w-4" />
      Logout
    </button>
  );
}
