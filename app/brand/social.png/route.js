import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#100d0d", color: "#f8efef", padding: "75px 88px", fontSize: 36 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 12, height: 52, background: "#ed640c" }} />
        <div style={{ fontSize: 34, fontWeight: 700 }}>CRASH DEVILS</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", fontWeight: 600, fontSize: 82, letterSpacing: -3, lineHeight: 1.06 }}>
        <div>From idea to</div>
        <div style={{ color: "#ff8839" }}>market in weeks.</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 27, color: "#c4bcbc" }}>
        <span>MVP · Web · Mobile · AI</span><span>crashdevils.com</span>
      </div>
    </div>,
    { width: 1200, height: 630 }
  );
}
