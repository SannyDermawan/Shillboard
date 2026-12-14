export function fmtPct(x: number | null | undefined, dp = 1): string {
  if (x === null || x === undefined || !Number.isFinite(x)) return "–";
  const abs = Math.abs(x);
  const d = abs >= 1000 ? 0 : dp;
  const s = abs >= 10000 ? `${Math.round(x / 1000)}K` : x.toFixed(d);
  return `${x > 0 ? "+" : x < 0 ? "" : ""}${s}%`.replace("-", "−");
}

export function fmtPlainPct(x: number | null | undefined, dp = 0): string {
  if (x === null || x === undefined || !Number.isFinite(x)) return "–";
  return `${x.toFixed(dp)}%`;
}

export function fmtUsd(x: number | null | undefined): string {
  if (x === null || x === undefined || !Number.isFinite(x)) return "–";
  const a = Math.abs(x);
  if (a >= 1e9) return `$${(x / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(x / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `$${(x / 1e3).toFixed(1)}K`;
  if (a >= 1) return `$${x.toFixed(2)}`;
  return `$${x.toPrecision(3)}`;
}

/** Token prices can be tiny: 0.0000123 -> "$0.0₄123" style is hard to read, use subscript zeros. */
export function fmtPrice(x: number | null | undefined): string {
  if (x === null || x === undefined || !Number.isFinite(x)) return "–";
  if (x >= 1) return `$${x.toLocaleString("en-US", { maximumFractionDigits: 4 })}`;
  const s = x.toFixed(20);
  const m = s.match(/^0\.(0*)(\d{1,4})/);
  if (!m) return `$${x}`;
  const zeros = m[1].length;
  if (zeros < 4) return `$${x.toPrecision(4)}`;
  const sub = String(zeros).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("");
  return `$0.0${sub}${m[2]}`;
}

export function fmtInt(x: number | null | undefined): string {
  if (x === null || x === undefined || !Number.isFinite(x)) return "–";
  return x.toLocaleString("en-US");
}

export function fmtCompact(x: number | null | undefined): string {
  if (x === null || x === undefined || !Number.isFinite(x)) return "–";
  if (x >= 1e6) return `${(x / 1e6).toFixed(1)}M`;
  if (x >= 1e3) return `${(x / 1e3).toFixed(x >= 1e4 ? 0 : 1)}K`;
  return String(x);
}

export function shortAddr(a: string, n = 4): string {
  return a.length > 2 * n + 1 ? `${a.slice(0, n)}…${a.slice(-n)}` : a;
}

export function relTime(ts: number, now: number): string {
  const d = now - ts;
  if (d < 60) return "now";
  if (d < 3600) return `${Math.floor(d / 60)}m ago`;
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
  if (d < 86400 * 60) return `${Math.floor(d / 86400)}d ago`;
  return `${Math.floor(d / 86400 / 30)}mo ago`;
}

export function utcDate(ts: number, withTime = true): string {
  const d = new Date(ts * 1000);
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  if (!withTime) return date;
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  return `${date}, ${time} UTC`;
}

export const signClass = (x: number | null | undefined) =>
  x === null || x === undefined ? "text-fg-3" : x > 0 ? "text-pos" : x < 0 ? "text-neg" : "text-fg-2";

/** Deterministic hue for avatars (no images of channels are fetched). */
export function hueOf(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 360;
}

/** Token names are user-chosen on launchpads; mask slurs so the site stays readable for everyone. */
const SLURS = /\b(n[i1]gg(?:a|er|ah|uh)s?|f[a@]gg?(?:ot)?s?|retards?|k[i1]kes?|ch[i1]nks?|sp[i1]cs?|tr[a@]nn(?:y|ies))\b/gi;
export function cleanName(s: string | null | undefined): string {
  return (s ?? "").replace(SLURS, (m) => m[0] + "*".repeat(m.length - 1));
}

/** A post signature with phone numbers and other long digit runs hidden. Signatures are
 *  free text that admins type, and some carry a contact number. */
export function maskSignature(name: string): string {
  return name
    .replace(/\+?\d[\d\s().-]{5,}\d/g, (m) => (m.replace(/\D/g, "").length >= 6 ? "•••" : m))
    .replace(/\(\s*•••\s*\)?/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}
