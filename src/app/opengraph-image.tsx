import { ImageResponse } from "next/og";
import { getMeta } from "@/lib/data";

export const dynamic = "force-static";
export const alt = "Shillboard: every Solana Telegram caller gets a grade";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GRADES = [
  ["A", "#5BE3A6"],
  ["B", "#B8E05C"],
  ["C", "#F2CF4A"],
  ["D", "#F59A4C"],
  ["F", "#F0506E"],
] as const;

export default function Image() {
  const m = getMeta();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0A0B0F", padding: 72, color: "#F4F5F7" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 600 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "#8B7CFF", display: "flex", alignItems: "center", justifyContent: "center", color: "#0A0B0F" }}>S</div>
          Shillboard
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: -3, lineHeight: 1 }}>Every caller gets a grade.</div>
          <div style={{ fontSize: 30, color: "#A8AFBB", marginTop: 24 }}>
            {`${m.calls} Solana calls from ${m.channels} public Telegram channels, priced with CoinGecko on-chain data.`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {GRADES.map(([g, c]) => (
            <div key={g} style={{ width: 84, height: 84, borderRadius: 18, background: c, color: "#0A0B0F", fontSize: 52, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {g}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
