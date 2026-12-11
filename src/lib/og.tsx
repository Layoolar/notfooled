import { ImageResponse } from "next/og";
import { SITE } from "../site";

export const OG_SIZE = { width: 1200, height: 630 };

/** The shared look of link-preview images: a headline, an optional message card, and the site name. */
export function ogImage({
  kicker,
  title,
  card,
}: {
  kicker: string;
  title: string;
  card?: { from: string; text: string; kind: string };
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "linear-gradient(135deg, #312e81 0%, #4f46e5 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: "#c7d2fe", fontWeight: 600, textTransform: "uppercase", letterSpacing: 2 }}>
            {kicker}
          </div>
          <div style={{ fontSize: card ? 60 : 84, fontWeight: 800, lineHeight: 1.1, marginTop: 16, maxWidth: 1050 }}>{title}</div>
        </div>
        {card && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              background: "white",
              color: "#0f172a",
              borderRadius: 28,
              padding: "28px 36px",
              maxWidth: 1000,
              boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
            }}
          >
            <div style={{ display: "flex", fontSize: 24, color: "#64748b" }}>
              {card.kind} from <span style={{ marginLeft: 10, fontWeight: 700, color: "#0f172a" }}>{card.from}</span>
            </div>
            <div style={{ fontSize: 30, marginTop: 10, lineHeight: 1.35 }}>{card.text}</div>
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 38, fontWeight: 800 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: "white",
                color: "#4f46e5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 16,
              }}
            >
              <svg width="36" height="36" viewBox="0 0 64 64">
                <path d="M14 33l11 11 25-26" fill="none" stroke="#4f46e5" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {SITE.name}
          </div>
          <div style={{ fontSize: 28, color: "#e0e7ff" }}>Free scam-spotting practice</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
