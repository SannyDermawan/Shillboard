import { ImageResponse } from "next/og";
import { getCaller, getLeaderboard } from "@/lib/data";
import { fmtPct } from "@/lib/format";
import { GRADE_STYLE, gradeKey } from "@/lib/grade-style";

export const dynamic = "force-static";
export const dynamicParams = false;
export const alt = "Caller report card on Shillboard";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getLeaderboard().rows.map((r) => ({ channel: r.channel }));
}

/** The OG renderer fetches extra fonts for emoji and non-Latin glyphs; keep the card to Latin text so builds never need the network. */
const latin = (s: string) => s.replace(/[^\u0020-\u024F]/g, "").replace(/\s+/g, " ").trim();

export default async function Image({ params }: { params: Promise<{ channel: string }> }) {
  const { channel } = await params;
  const c = getCaller(channel);
  const r = c?.row;
  const g = gradeKey(r?.stats30.grade);
  const st = GRADE_STYLE[g];
  const stat = (label: string, value: string) => (
    <div style={{ display: "flex", flexDirection: "column", padding: "18px 22px", borderRadius: 16, border: "1px solid #232733", background: "#12141A", width: 196 }}>
      <div style={{ fontSize: 20, color: "#6B7380", letterSpacing: 2 }}>{label}</div>
      <div style={{ fontSize: 40, fontWeight: 600, marginTop: 8 }}>{value}</div>
    </div>
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0A0B0F", padding: 72, color: "#F4F5F7", gap: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ fontSize: 28, color: "#8B7CFF", fontWeight: 600 }}>Shillboard · 30-day report card</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 68, fontWeight: 600, letterSpacing: -2, lineHeight: 1.05 }}>{latin(r?.title ?? "") || channel}</div>
            <div style={{ fontSize: 28, color: "#A8AFBB", marginTop: 12 }}>{`@${r?.username ?? channel}`}</div>
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            {stat("MEDIAN 24H", fmtPct(r?.stats30.medianR24h ?? null))}
            {stat("UP AFTER 7D", r?.stats30.pctPositive7d == null ? "–" : `${Math.round(r.stats30.pctPositive7d)}%`)}
            {stat("DIED", r?.stats30.pctDead == null ? "–" : `${Math.round(r.stats30.pctDead)}%`)}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 260, height: 260, borderRadius: 56, background: st.hex, color: "#0A0B0F", fontSize: 170, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {g === "NA" ? "–" : g}
          </div>
          <div style={{ fontSize: 18, color: "#6B7380", marginTop: 20 }}>Past performance, not financial advice</div>
        </div>
      </div>
    ),
    size,
  );
}
