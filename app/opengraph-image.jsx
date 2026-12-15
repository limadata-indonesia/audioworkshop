import { ImageResponse } from "next/og";

export const alt = "Audio Workshop Indonesia — Premium Car Audio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0C0C0E", color: "#F0F0F2", borderBottom: "10px solid #C9A84C" }}>
        <div style={{ fontSize: 24, letterSpacing: 10, color: "#C9A84C", marginBottom: 28 }}>PREMIUM CAR AUDIO</div>
        <div style={{ fontSize: 96, fontWeight: 900, letterSpacing: -2 }}>AUDIO WORKSHOP</div>
        <div style={{ fontSize: 34, color: "#C9C9D2", marginTop: 24 }}>Authorized distributor in Indonesia</div>
        <div style={{ fontSize: 28, color: "#8A8A96", marginTop: 36 }}>Focal · Alpine · Audison · Hertz</div>
      </div>
    ),
    size
  );
}
