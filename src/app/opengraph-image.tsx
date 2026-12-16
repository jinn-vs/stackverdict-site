import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default share image (pages without their own image use this). */
export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "linear-gradient(100deg, #00482f 0%, #008254 65%, #0a9a66 100%)", color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 84, height: 84, background: "white", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg viewBox="0 0 32 32" width="64" height="64">
              <path d="M8 16.5l5 5L24 10" fill="none" stroke="#008254" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ fontSize: 64, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>
        <div style={{ marginTop: 36, fontSize: 44, fontWeight: 700, maxWidth: 950, lineHeight: 1.2 }}>{SITE_TAGLINE}</div>
        <div style={{ marginTop: 24, fontSize: 26, color: "#e8fdac" }}>Reviews · Comparisons · Alternatives · Free calculators</div>
      </div>
    ),
    size,
  );
}
