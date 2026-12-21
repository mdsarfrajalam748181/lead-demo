import { redirect } from "next/navigation";
import { LayoutDashboard } from "lucide-react";
import LeadTable from "@/components/LeadTable";
import LogoutButton from "@/components/LogoutButton";
import CreateAgencyForm from "@/components/CreateAgencyForm";
import { requireAdmin } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await requireAdmin();
  if (!session) {
    redirect("/login");
  }

  const isSuperAdmin = session.role === "super-admin";

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5 text-brand-400" />
            <span className="text-sm font-medium text-brand-400">Agency Dashboard</span>
            <span className="text-xs text-slate-500">
              {session.email} ({isSuperAdmin ? "Super Admin" : "Agency"})
            </span>
          </div>
          <LogoutButton />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Lead Management</h1>
        <p className="text-slate-400 mb-8">
          {isSuperAdmin
            ? "View all leads across agencies and create new agency accounts."
            : "Sample leads are hidden by default for agencies; toggle below to view."}
        </p>
        {isSuperAdmin && <CreateAgencyForm />}
        <LeadTable defaultShowDemo={isSuperAdmin} />
      </section>
    </div>
  );
}
