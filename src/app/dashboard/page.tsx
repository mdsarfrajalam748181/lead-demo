import LeadTable from "@/components/LeadTable";
import { LayoutDashboard } from "lucide-react";

export default function DashboardPage() {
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
