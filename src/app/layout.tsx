import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const SITE_URL = "https://leads.sarfarazenterprise.com";
const SITE_NAME = "Sarfaraz Leads";
const SITE_TITLE = "Sarfaraz Leads — AI Lead Conversion & Qualification System";
const description =
  "AI lead conversion system for agencies: automated lead capture, instant AI follow-up drafts, HOT/WARM/COLD lead scoring, and agency lead management workflows.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Sarfaraz Leads",
  },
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
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#0B1120] flex flex-col">
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
