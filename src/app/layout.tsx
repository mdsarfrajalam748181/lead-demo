import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";
const description =
  "AI-powered lead qualification, instant replies, and follow-up drafts for real estate, dental, and home-service agencies. Capture, score, and convert every enquiry automatically.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AI Lead Conversion System",
    template: "%s | AI Lead Conversion System",
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "AI Lead Conversion System",
    description,
    type: "website",
    url: "/",
    siteName: "AI Lead Conversion System",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "AI Lead Conversion System" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Lead Conversion System",
    description,
    images: ["/og.png"],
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
