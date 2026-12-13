import { ImageResponse } from "next/og";
import { getMeta } from "@/lib/data";

export const dynamic = "force-static";
export const alt = "Shillboard: every Solana Telegram caller gets a grade";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GRADES = [
  ["A", "#22C55E"],
  ["B", "#A3E635"],
  ["C", "#FACC15"],
  ["D", "#FB923C"],
  ["F", "#EF4444"],
] as const;

export default function Image() {
  const m = getMeta();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0A0A0A", padding: 72, color: "#F2F2F2" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 600 }}>
          <svg width="48" height="48" viewBox="0 0 24 24">
            <rect width="24" height="24" rx="6.5" fill="#F2F2F2" />
            <rect x="4.5" y="11" width="4.2" height="8" rx="1.1" fill="#0A0A0A" />
            <rect x="9.9" y="6" width="4.2" height="13" rx="1.1" fill="#0A0A0A" />
            <rect x="15.3" y="13.5" width="4.2" height="5.5" rx="1.1" fill="#0A0A0A" />
          </svg>
          Shillboard
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: -3, lineHeight: 1 }}>Every caller gets a grade.</div>
          <div style={{ fontSize: 30, color: "#A3A3A3", marginTop: 24 }}>
            {`${m.calls} Solana calls from ${m.channels} public Telegram channels, priced with CoinGecko on-chain data.`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {GRADES.map(([g, c]) => (
            <div key={g} style={{ width: 84, height: 84, borderRadius: 18, background: c, color: "#0A0A0A", fontSize: 52, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {g}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
