import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import { Sparkles } from "lucide-react";
import { findAgencyBySlug } from "@/lib/db";

export const dynamic = "force-dynamic";

const SITE_URL = "https://leads.sarfarazenterprise.com";
const SITE_TITLE = "Sarfaraz Leads — AI Lead Conversion & Qualification System";
const description =
  "AI lead conversion system for agencies: automated lead capture, instant AI follow-up drafts, HOT/WARM/COLD lead scoring, and agency lead management workflows.";
const defaultBookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL || "#lead-form";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description,
  keywords: [
    "AI lead conversion system",
    "lead management software",
    "automated lead capture",
    "agency lead CRM",
    "real estate lead automation",
    "Sarfaraz Leads",
    "LeadFlow by Sarfaraz",
    "Sarfaraz Enterprise",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: SITE_TITLE,
    description,
    siteName: "Sarfaraz Leads",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Sarfaraz Leads",
      alternateName: ["LeadFlow by Sarfaraz", "AI Lead Conversion & Qualification System"],
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description:
        "AI-powered lead qualification that scores enquiries HOT, WARM, or COLD, sends instant email alerts, and drafts personalised follow-up replies.",
      publisher: {
        "@type": "Organization",
        name: "Sarfaraz Enterprise",
        url: "https://sarfarazenterprise.com",
      },
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "Organization",
      name: "Sarfaraz Enterprise",
      url: "https://sarfarazenterprise.com",
      owns: {
        "@type": "WebSite",
        name: "Sarfaraz Leads",
        alternateName: "LeadFlow by Sarfaraz",
        url: SITE_URL,
      },
    },
  ],
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ agency?: string }>;
}) {
  const { agency } = await searchParams;
  let bookingUrl = defaultBookingUrl;
  if (agency) {
    try {
      const a = await findAgencyBySlug(agency.toLowerCase());
      if (a?.bookingUrl && /^https?:\/\//i.test(a.bookingUrl)) bookingUrl = a.bookingUrl;
    } catch {
      // DB unavailable — fall back to env booking URL
    }
  }
  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-brand-400" aria-hidden="true" />
            <span className="text-sm font-medium text-brand-400">AI-Powered Lead Qualification</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight">
            Turn Every Enquiry Into
            <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent"> Qualified Leads</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl leading-relaxed">
            Capture every enquiry, let AI score HOT / WARM / COLD in seconds, and send instant
            follow-ups — so no high-intent lead ever slips through.
          </p>
          <p className="mt-3 text-sm text-slate-500">
            Built for Real Estate, Dental Clinics, and Roofing / Home Services — with instant
            appointment booking.
          </p>
          <p className="mt-2 text-sm text-brand-300">
            Custom-branded setup starting at <strong className="text-brand-200">$49/mo</strong> — free 1-week test for your business.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#lead-form"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm shadow-lg shadow-brand-600/20 transition-colors"
            >
              Get Started
            </a>
            <a
              href={bookingUrl}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-navy-600/60 text-slate-200 hover:bg-navy-700/50 font-semibold text-sm transition-colors"
            >
              Book a Call
            </a>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16" aria-label="Lead capture form">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <LeadForm agencySlug={agency ?? null} />
            <p className="mt-3 text-xs text-slate-500">
              Please do not submit sensitive medical details (for dental enquiries).
            </p>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-4">
            <div className="bg-navy-800/40 border border-navy-600/40 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-white mb-3">How It Works</h2>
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
              <h2 className="text-sm font-semibold text-white mb-3">Lead Classifications</h2>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">HOT</span>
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
