import Link from "next/link";

const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL || "#lead-form";

export default function Footer() {
  return (
    <footer className="border-t border-navy-600/60 bg-navy-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
        <p className="text-slate-500">
          &copy; {new Date().getFullYear()} AI Lead Conversion System
        </p>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2" aria-label="Footer navigation">
          <Link href="/privacy" className="text-slate-400 hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="text-slate-400 hover:text-white transition-colors">Terms of Service</Link>
          <a
            href={bookingUrl}
            className="inline-flex items-center px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-medium text-xs transition-colors"
          >
            Book a Call
          </a>
        </nav>
      </div>
    </footer>
  );
}
