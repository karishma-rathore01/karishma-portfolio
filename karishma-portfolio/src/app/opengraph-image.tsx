import { ImageResponse } from "next/og";

export const alt = "Karishma Rathore — Python Developer · Computer Vision & Data Analytics";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#07080f",
          color: "#ece6da",
          padding: "64px 72px",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 4, color: "#a8a398", fontFamily: "monospace" }}>
          <span>PORTFOLIO — 2026</span>
          <span style={{ color: "#93a9ff" }}>● BHILAI, IN</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 150, lineHeight: 0.85, letterSpacing: -6 }}>KARISHMA</div>
          <div style={{ fontSize: 150, lineHeight: 0.85, letterSpacing: -6, display: "flex" }}>
            RATHORE<span style={{ color: "#93a9ff" }}>.</span>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#a8a398", fontFamily: "monospace", letterSpacing: 2 }}>
          PYTHON DEVELOPER / COMPUTER VISION / DATA ANALYTICS
        </div>
      </div>
    ),
    size,
  );
}
