import { ImageResponse } from "next/og";

// Default social-sharing image for every page (MM-P2-07). Generated, so there is no image file to keep in sync.
export const alt = "MeweMarket: business apps in one workspace";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72,
        background: "linear-gradient(135deg, #0b0f24 0%, #1e1b4b 55%, #5b5bf6 100%)", color: "white", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "#5b5bf6", display: "flex", flexWrap: "wrap", padding: 14, gap: 8 }}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 18, height: 18, borderRadius: i === 3 ? 9 : 5, background: "white", opacity: i === 2 ? 0.7 : 1 }} />)}
          </div>
          <div style={{ fontSize: 44, fontWeight: 800 }}>MeweMarket</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.1 }}>Every app your business runs on. One workspace.</div>
          <div style={{ fontSize: 32, opacity: 0.8 }}>Over 100 simple business apps · Free plan for 3 users</div>
        </div>
        <div style={{ fontSize: 26, opacity: 0.7 }}>mewemarket.com · MeWeBe Limited</div>
      </div>
    ),
    size,
  );
}
