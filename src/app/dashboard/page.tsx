import { redirect } from "next/navigation";
import type { Metadata } from "next";
import LeadTable from "@/components/LeadTable";
import CreateAgencyForm from "@/components/CreateAgencyForm";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const session = await requireAdmin();
  if (!session) {
    redirect("/login");
  }

  const isSuperAdmin = session.role === "super-admin";

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Lead Management</h1>
        <p className="text-slate-400 mb-6 text-sm sm:text-base">
          {isSuperAdmin
            ? "View all leads across agencies and manage agency accounts."
            : "View and manage your agency's leads."}
        </p>
        {isSuperAdmin && <CreateAgencyForm />}
        <LeadTable defaultShowSamples={false} />
      </section>
    </div>
  );
}
