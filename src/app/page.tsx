import LeadForm from "@/components/LeadForm";
import { Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ agency?: string }>;
}) {
  const { agency } = await searchParams;
  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-brand-400" />
            <span className="text-sm font-medium text-brand-400">AI-Powered Lead Qualification</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight">
            Turn Enquiries Into
            <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent"> Qualified Leads</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl leading-relaxed">
            See how AI instantly analyses incoming enquiries, classifies lead quality, and drafts
            personalised follow-ups in seconds.
          </p>
        </div>
      </section>

      {/* Form Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <LeadForm agencySlug={agency ?? null} />
          </div>

          {/* Sidebar Info */}
          <div className="space-y-4">
            <div className="bg-navy-800/40 border border-navy-600/40 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-3">How It Works</h3>
              <ol className="space-y-3">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-500/20 text-brand-400 text-xs flex items-center justify-center font-semibold">1</span>
                  <span className="text-sm text-slate-400">Select your industry niche</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-500/20 text-brand-400 text-xs flex items-center justify-center font-semibold">2</span>
                  <span className="text-sm text-slate-400">Fill in the lead enquiry form</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-500/20 text-brand-400 text-xs flex items-center justify-center font-semibold">3</span>
                  <span className="text-sm text-slate-400">AI analyses and classifies the lead</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-500/20 text-brand-400 text-xs flex items-center justify-center font-semibold">4</span>
                  <span className="text-sm text-slate-400">Get instant reply, classification and follow-up draft</span>
                </li>
              </ol>
            </div>

            <div className="bg-navy-800/40 border border-navy-600/40 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Lead Classifications</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">HOT</span>
                  <span className="text-xs text-slate-400">Urgent, ready to buy</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">WARM</span>
                  <span className="text-xs text-slate-400">Researching, interested</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/30">COLD</span>
                  <span className="text-xs text-slate-400">Vague, needs qualification</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
