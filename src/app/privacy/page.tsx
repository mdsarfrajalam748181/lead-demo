import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How AI Lead Conversion System collects, uses, and protects your information.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 text-slate-300">
      <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
      <p className="text-sm text-slate-400">Last updated: December 2026</p>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-white">Information we collect</h2>
        <p className="text-sm leading-relaxed">When you submit an enquiry through our lead form, we collect the name, contact details, selected service category, and message you provide.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-white">How we use it</h2>
        <p className="text-sm leading-relaxed">Your enquiry is processed by our AI assistant to classify and respond to your request, and is shared only with the relevant agency so they can follow up with you.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-white">Data storage and security</h2>
        <p className="text-sm leading-relaxed">Enquiry data is stored securely in an encrypted database. We do not sell or rent personal information to third parties.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-white">Contact</h2>
        <p className="text-sm leading-relaxed">For privacy requests or questions, please contact us through the booking link in the footer.</p>
      </section>
    </div>
  );
}
