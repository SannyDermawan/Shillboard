import { AbsoluteFill } from "remotion";
import g from "./generated.json";
import { Abs, C, Logo, MONO, SANS, mix, prog, useT } from "./ui";

const int = (n: number) => Math.round(n).toLocaleString("en-US");
const pct = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n) >= 10 ? Math.min(99.9, Math.abs(n)).toFixed(Math.abs(n) >= 99.5 && Math.abs(n) < 100 ? 1 : 0) : Math.abs(n).toFixed(1)}%`;
const gain = (n: number) => `+${Math.round(n)}%`;

const HYPE = ["🚀 next 100x", "🔥 early gem", "📈 send it", "🚀🚀 LFG", "👀 don't miss this", "💎 hold tight", "⚡ just launched"];
const CW = 340, CH = 160;
// Five columns by five rows, with the middle of row three left open for the counter.
const SLOTS = Array.from({ length: 25 }, (_, i) => ({ c: i % 5, r: Math.floor(i / 5) })).filter((s) => !(s.r === 2 && s.c > 0 && s.c < 4));
const WIN_SLOTS = [6, 8, 13, 15];
let w = 0, l = 0;
const CARDS = SLOTS.map((s, i) => {
  const win = WIN_SLOTS.includes(i);
  const d = win ? g.winners[w++] : g.losers[l++ % g.losers.length];
  const z = win ? 1 : [0.86, 1.02, 0.78, 0.94, 0.9][(i * 7) % 5]; // depth: smaller is further back
  return { ...d, win, z, order: (i * 9) % SLOTS.length, letter: String.fromCharCode(65 + i), hype: HYPE[(i * 3) % HYPE.length],
    x: 960 + (s.c - 2) * 384 + (((i * 37) % 30) - 15), y: 446 + (s.r - 2) * 180 + (((i * 53) % 14) - 7) };
});

function Cards() {
  const t = useT();
  return (
    <Abs style={{ opacity: 1 - prog(t, 9.2, 0.7) }}>
      {[...CARDS].sort((a, b) => a.z - b.z).map((c) => {
        const inAt = 0.05 + c.order * 0.14;
        const k = prog(t, inAt, 0.65);
        const par = (t - 5) * -7 * (c.z - 0.6); // gentle parallax: near cards drift faster
        const turn = prog(t, 4.3 + c.order * 0.06, 0.5);
        const fall = c.win ? 0 : prog(t, 5.7 + c.order * 0.13, 1.5, (x) => x * x);
        const snap = c.win ? prog(t, 5 + c.order * 0.03, 0.45) : 0;
        const flash = c.win && t > 5.1 ? Math.max(0, 1 - prog(t, 5.1 + c.order * 0.03, 0.9)) * 0.16 : 0;
        const color = c.win ? C.pos : C.fg3;
        return (
          <div key={c.mint + c.letter} style={{
            position: "absolute", left: c.x - CW / 2, top: c.y - CH / 2 + par, width: CW, height: CH, boxSizing: "border-box", padding: "15px 20px", borderRadius: 16,
            background: "#161616", border: `1.5px solid ${c.win ? `rgba(34,197,94,${turn * 0.9})` : C.strong}`, outline: `1px solid ${C.strong}`, fontFamily: SANS, color: C.fg,
            transform: `translateY(${(1 - k) * 380 + fall * 640}px) scale(${c.z * mix(0.7, 1, k) * (c.win ? 1 + snap * 0.07 : 1 - turn * 0.06 - fall * 0.35)})`,
            opacity: Math.min(1, k * 1.5) * (c.win ? 1 : mix(1, 0.72, turn) * (1 - fall)) * mix(0.85, 1, (c.z - 0.78) / 0.24),
            filter: `${c.z < 0.88 ? "blur(1.6px) " : ""}grayscale(${c.win ? 0 : turn})`,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 18, color: C.fg2 }}>
              <span style={{ width: 30, height: 30, borderRadius: 15, background: "#262626", display: "grid", placeItems: "center", fontSize: 14, fontWeight: 600, color: C.fg }}>{c.letter}</span>@channel_{c.letter}
            </div>
            <div style={{ marginTop: 13, fontSize: 27, fontWeight: 650, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>${c.symbol} <span style={{ fontSize: 19, fontWeight: 500, color: C.fg2 }}>{c.hype}</span></div>
            <div style={{ marginTop: 11, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: MONO }}>
              <span style={{ fontSize: 17, color: C.fg3 }}>{c.mint.slice(0, 5)}…{c.mint.slice(-4)}</span>
              <span style={{ fontSize: 25, fontWeight: 700, color: c.win ? C.pos : "#d4d4d4", opacity: turn }}>{c.win ? gain(c.r24h) : pct(c.r24h)}</span>
            </div>
            {c.win && <>
              <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: "#fff", opacity: flash }} />
              {[0, 1, 2, 3].map((q) => <span key={q} style={{ position: "absolute", width: 26, height: 26, opacity: snap, borderColor: C.fg, borderStyle: "solid", borderWidth: `${q < 2 ? 3 : 0}px ${q % 2 ? 3 : 0}px ${q < 2 ? 0 : 3}px ${q % 2 ? 0 : 3}px`, left: q % 2 ? undefined : mix(-34, -14, snap), right: q % 2 ? mix(-34, -14, snap) : undefined, top: q < 2 ? mix(-34, -14, snap) : undefined, bottom: q < 2 ? undefined : mix(-34, -14, snap) }} />)}
            </>}
          </div>
        );
      })}
    </Abs>
  );
}

function Counter() {
  const t = useT();
  const o = prog(t, 0.1, 0.4) * (1 - prog(t, 4, 0.5));
  return (
    <div style={{ position: "absolute", left: 960 - 520, top: 446 - 130, width: 1040, height: 260, opacity: o, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "radial-gradient(closest-side, #0a0a0a 55%, transparent)" }}>
      <div style={{ fontFamily: MONO, fontSize: 156, lineHeight: 1, fontWeight: 700, color: C.fg, letterSpacing: "-0.05em" }}>{int(g.calls * prog(t, 0.1, 3, (x) => 1 - (1 - x) ** 2.2))}</div>
      <div style={{ fontFamily: MONO, fontSize: 30, color: C.fg2, letterSpacing: "0.1em", marginTop: 16 }}>CALLS TRACKED</div>
    </div>
  );
}

function Numbers() {
  const t = useT();
  const out = 1 - prog(t, 17.5, 0.5);
  const n = prog(t, 10.5, 2.2);
  const items = [
    { at: 10.2, v: `${Math.round(g.pctDead * n)}%`, color: C.fg, l: ["of called tokens were", "dead by day 7"] },
    { at: 10.7, v: `−${Math.round(Math.abs(g.medianR24h) * prog(t, 11, 2.2))}%`, color: C.neg, l: ["median return", "24 hours after a call"] },
  ];
  return (
    <Abs style={{ opacity: out }}>
      <div style={{ position: "absolute", top: 210, left: 160, right: 160, display: "grid", gridTemplateColumns: "1fr 1fr" }}>
        {items.map((i, q) => { const k = prog(t, i.at, 0.7); return (
          <div key={q} style={{ textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 40}px)`, borderLeft: q ? `1.5px solid ${C.border}` : undefined }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 290, lineHeight: 1, letterSpacing: "-0.07em", color: i.color }}>{i.v}</div>
            <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 46, lineHeight: 1.25, color: C.fg, marginTop: 30 }}>{i.l[0]}<br />{i.l[1]}</div>
          </div>); })}
      </div>
      <div style={{ position: "absolute", top: 750, width: "100%", textAlign: "center", fontFamily: MONO, fontSize: 28, color: C.fg2, opacity: prog(t, 12, 0.6) }}>
        Across {int(g.scored)} scored calls from {g.channels} channels · CoinGecko on-chain prices
      </div>
    </Abs>
  );
}

const PILLS = ["Priced by CoinGecko at 1h · 24h · 7d", "Dead tokens included", "Anchored on Solana"];
function Solution() {
  const t = useT();
  const out = prog(t, 27.4, 0.7);
  const word = prog(t, 18.9, 0.7);
  const stampAt = 21.4;
  return (
    <Abs style={{ opacity: 1 - out, transform: `scale(${1 + out * 0.12})`, fontFamily: SANS }}>
      <div style={{ position: "absolute", top: 120, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 36 }}>
        <Logo size={168} k={prog(t, 18.05, 0.8)} />
        <div style={{ overflow: "hidden", width: word * 690 }}><div style={{ fontSize: 138, fontWeight: 700, letterSpacing: "-0.05em", color: C.fg, opacity: word, whiteSpace: "nowrap", lineHeight: 1.25 }}>Shillboard</div></div>
      </div>
      <div style={{ position: "absolute", top: 400, width: "100%", display: "flex", justifyContent: "center", gap: 34 }}>
        {Object.entries(C.grade).map(([k, c], i) => {
          const a = prog(t, 19.9 + i * 0.16, 0.5);
          const isTop = k === g.top[0].grade;
          const s = isTop ? prog(t, stampAt, 0.42) : 0;
          const focus = prog(t, stampAt, 0.4);
          return (
            <div key={k} style={{ width: 168, height: 168, borderRadius: 84, display: "grid", placeItems: "center", border: `7px solid ${c}`, background: isTop ? `rgba(163,230,53,${0.08 + 0.14 * s})` : `${c}14`, color: c, fontSize: 92, fontWeight: 800, boxSizing: "border-box",
              opacity: a * (isTop ? 1 : mix(1, 0.5, focus * (1 - prog(t, 23.2, 0.6)))), transform: `translateY(${(1 - a) * 30}px) scale(${isTop && t >= stampAt ? mix(1.55, 1.16, s) : 1})` }}>{k}</div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 668, width: "100%", display: "flex", justifyContent: "center", gap: 24 }}>
        {PILLS.map((p, i) => { const k = prog(t, 23 + i * 0.75, 0.6); return (
          <div key={p} style={{ opacity: k, transform: `translateY(${(1 - k) * 24}px)`, display: "flex", alignItems: "center", gap: 14, padding: "18px 30px", borderRadius: 60, border: `1.5px solid ${C.strong}`, background: C.s1, fontSize: 34, fontWeight: 500, color: C.fg }}>
            <svg width="26" height="26" viewBox="0 0 16 16" fill="none" stroke={C.pos} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5l3.3 3.3L13 4.8" /></svg>{p}
          </div>); })}
      </div>
    </Abs>
  );
}

export function Intro() {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {t < 10.2 && <Cards />}
      {t < 4.6 && <Counter />}
      {t > 10 && t < 18.1 && <Numbers />}
      {t > 17.9 && <Solution />}
    </AbsoluteFill>
  );
}
