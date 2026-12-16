import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#008254", borderRadius: 0 }}>
        <svg viewBox="0 0 32 32" width="130" height="130">
          <path d="M8 16.5l5 5L24 10" fill="none" stroke="#8dc63f" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size,
  );
}
