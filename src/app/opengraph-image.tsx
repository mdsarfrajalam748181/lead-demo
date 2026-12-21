import { ImageResponse } from "next/og";

export const alt = "Sarfaraz Leads — AI Lead Conversion & Qualification System";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function LogoMark({ px }: { px: number }) {
  return (
    <svg width={px} height={px} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="lf" x1="4" y1="28" x2="28" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#06B6D4" />
          <stop offset="1" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#lf)" />
      <path d="M16 6.5L23.5 15H18.75V24.5H13.25V15H8.5L16 6.5Z" fill="#FFFFFF" />
    </svg>
  );
}

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0B1120 0%, #101B33 60%, #1E1B4B 100%)",
          padding: "80px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 28 }}>
            <LogoMark px={92} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 40, color: "#FFFFFF", fontWeight: 700 }}>
                LeadFlow by Sarfaraz
              </div>
              <div style={{ display: "flex", fontSize: 22, color: "#06B6D4", fontWeight: 600, letterSpacing: 2 }}>
                SARFARAZ LEADS
              </div>
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 66, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.15 }}>
            Turn Every Enquiry Into Qualified Leads
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#94A3B8", marginTop: 28, lineHeight: 1.4 }}>
            AI lead scoring · Instant follow-up drafts · Agency dashboards
          </div>
        </div>
        <div style={{ width: 340, display: "flex", flexDirection: "column", gap: 16 }}>
          {["HOT — ready to buy", "WARM — researching", "COLD — needs nurture"].map((t) => (
            <div
              key={t}
              style={{
                display: "flex",
                padding: "18px 24px",
                borderRadius: 14,
                border: "1px solid rgba(255,255,255,0.12)",
                background: "rgba(255,255,255,0.04)",
                color: "#E2E8F0",
                fontSize: 24,
                fontWeight: 600,
              }}
            >
              {t}
            </div>
          ))}
          <div style={{ display: "flex", color: "#06B6D4", fontSize: 22, marginTop: 12 }}>
            leads.sarfarazenterprise.com
          </div>
        </div>
      </div>
    ),
    size
  );
}
