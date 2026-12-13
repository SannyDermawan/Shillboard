"use client";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { fmtPct, fmtPrice, utcDate } from "@/lib/format";
import { SegmentedControl } from "./SegmentedControl";

type Range = "1h" | "24h" | "7d";
const H = 3600;

export interface Checkpoint {
  key: "1h" | "24h" | "7d";
  ts: number;
  ret: number | null;
}

export function CallChart({
  hour,
  minute,
  callTs,
  p0,
  p0Ts,
  checkpoints,
  dead,
  height = 360,
}: {
  hour: [number, number, number, number, number, number][];
  minute: [number, number][];
  callTs: number;
  p0: number | null;
  p0Ts: number | null;
  checkpoints: Checkpoint[];
  dead: boolean | null;
  height?: number;
}) {
  const reduce = useReducedMotion();
  const [range, setRange] = useState<Range>("7d");
  const [hover, setHover] = useState<{ x: number; ts: number; p: number } | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const W = 860;
  const PAD = { l: 12, r: 92, t: 36, b: 26 };

  const pts = useMemo(() => {
    const start = callTs - (range === "1h" ? 10 * 60 : H);
    const end = callTs + (range === "1h" ? H + 10 * 60 : range === "24h" ? 25 * H : 7 * 24 * H + H);
    let series: [number, number][];
    if (range === "1h") series = minute.map(([t, c]) => [t + 60, c]);
    else {
      // hourly closes, with minute detail around the entry for 24h
      const hs = hour.map((k) => [k[0] + H, k[4]] as [number, number]);
      series = range === "24h" ? [...minute.map(([t, c]) => [t + 60, c] as [number, number]).filter(([t]) => t < callTs + H), ...hs.filter(([t]) => t >= callTs + H)] : hs;
      if (p0 && p0Ts) series = [[p0Ts + 60, p0], ...series.filter(([t]) => t > p0Ts + 60)];
    }
    // flat lead-in before the call, from the first candle's open
    const pre = hour.filter((k) => k[0] < callTs).map((k) => [k[0] + H, k[4]] as [number, number]);
    return [...(range === "1h" ? [] : pre), ...series].filter(([t]) => t >= start && t <= end).sort((a, b) => a[0] - b[0]);
  }, [hour, minute, callTs, p0, p0Ts, range]);

  if (pts.length < 2 || !p0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-border bg-surface-1 text-fg-3" style={{ height }}>
        No price data for this call.
      </div>
    );
  }
  const tEnd = Math.max(pts[pts.length - 1][0], callTs + 60);
  const t0 = Math.min(pts[0][0], callTs - (tEnd - callTs) * 0.06);
  const t1 = tEnd;
  const prices = pts.map((p) => p[1]);
  const lo = Math.min(...prices, p0);
  const hi = Math.max(...prices, p0);
  const log = hi / lo > 20;
  const tf = (v: number) => (log ? Math.log(v) : v);
  const yMin = tf(lo);
  const yMax = tf(hi);
  const pad = (yMax - yMin) * 0.08 || Math.abs(yMax) * 0.05 || 1;
  const X = (t: number) => PAD.l + ((t - t0) / (t1 - t0)) * (W - PAD.l - PAD.r);
  const Y = (p: number) => PAD.t + (1 - (tf(p) - (yMin - pad)) / (yMax - yMin + 2 * pad)) * (height - PAD.t - PAD.b);
  const d = pts.map(([t, p], i) => `${i ? "L" : "M"}${X(t).toFixed(1)},${Y(p).toFixed(1)}`).join("");
  const last = pts[pts.length - 1][1];
  const up = last >= p0;
  const color = dead ? "#737373" : up ? "#22C55E" : "#EF4444";
  const area = `${d}L${X(pts[pts.length - 1][0]).toFixed(1)},${height - PAD.b}L${X(pts[0][0]).toFixed(1)},${height - PAD.b}Z`;
  const cps = checkpoints.filter((c) => c.ret !== null && c.ts >= t0 && c.ts <= t1);
  const ticks = Array.from({ length: 5 }, (_, i) => t0 + ((t1 - t0) * (i + 0.5)) / 5);
  const yTicks = Array.from({ length: 4 }, (_, i) => {
    const v = yMin - pad + ((yMax - yMin + 2 * pad) * (i + 0.5)) / 4;
    return log ? Math.exp(v) : v;
  });

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = ref.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const t = t0 + ((x - PAD.l) / (W - PAD.l - PAD.r)) * (t1 - t0);
    let best = pts[0];
    for (const p of pts) if (Math.abs(p[0] - t) < Math.abs(best[0] - t)) best = p;
    setHover({ x: X(best[0]), ts: best[0], p: best[1] });
  };

  return (
    <div className="rounded-lg border border-border bg-surface-1">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <SegmentedControl
          id="chart-range"
          value={range}
          onChange={(v) => {
            setRange(v);
            setHover(null);
          }}
          options={[
            { value: "1h", label: "1H" },
            { value: "24h", label: "24H" },
            { value: "7d", label: "7D" },
          ]}
        />
        <div className="num min-h-5 text-[12px] text-fg-2">
          {hover ? (
            <>
              <span className="text-fg-3">{utcDate(hover.ts)}</span> · <span className="text-fg">{fmtPrice(hover.p)}</span> ·{" "}
              <span className={hover.p >= p0 ? "text-pos" : "text-neg"}>{fmtPct((100 * (hover.p - p0)) / p0)}</span> from entry
            </>
          ) : (
            <span className="text-fg-3">Price in USD{log ? " · log scale" : ""} · times in UTC</span>
          )}
        </div>
      </div>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${height}`}
        className="block h-auto w-full touch-none select-none"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label="Price chart after the call"
      >
        <defs>
          <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.16" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={Y(v)} y2={Y(v)} stroke="#1F1F1F" />
            <text x={W - PAD.r + 8} y={Y(v) + 4} fill="#737373" fontSize="11" fontFamily="var(--font-mono)">
              {fmtPrice(v)}
            </text>
          </g>
        ))}
        {ticks.map((t) => (
          <text key={t} x={X(t)} y={height - 8} fill="#737373" fontSize="11" textAnchor="middle" fontFamily="var(--font-mono)">
            {range === "7d"
              ? new Date(t * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
              : new Date(t * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })}
          </text>
        ))}
        {/* entry price line */}
        <line x1={X(callTs)} x2={W - PAD.r} y1={Y(p0)} y2={Y(p0)} stroke="#F2F2F2" strokeOpacity="0.45" strokeDasharray="3 4" />
        <motion.path
          key={`a-${range}`}
          d={area}
          fill="url(#area)"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        />
        <motion.path
          key={`l-${range}`}
          d={d}
          fill="none"
          stroke={color}
          strokeWidth="1.8"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
        {/* call marker */}
        <motion.g initial={reduce ? false : { opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.5 }}>
          <line x1={X(callTs)} x2={X(callTs)} y1={22} y2={height - PAD.b} stroke="#F2F2F2" strokeWidth="1" />
          <rect x={Math.max(X(callTs) - 30, 2)} y={6} width={60} height={18} rx={9} fill="#F2F2F2" />
          <text x={Math.max(X(callTs), 32)} y={19} fill="#0A0A0A" fontSize="10.5" fontWeight="700" textAnchor="middle" fontFamily="var(--font-mono)" letterSpacing="0.06em">
            CALLED
          </text>
        </motion.g>
        {cps.map((c, i) => {
          const price = p0 * (1 + (c.ret as number) / 100);
          const cx = X(c.ts);
          const cy = Y(price);
          const pos = (c.ret as number) >= 0;
          const label = `+${c.key} ${fmtPct(c.ret)}`;
          const w = label.length * 6.6 + 14;
          const lx = Math.min(Math.max(cx - w / 2, PAD.l), W - PAD.r - w);
          const ly = cy - 30 < PAD.t ? cy + 12 : cy - 30;
          return (
            <motion.g
              key={`${range}-${c.key}`}
              initial={reduce ? false : { opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
              transition={{ delay: 0.9 + i * 0.12, type: "spring", stiffness: 400, damping: 22 }}
            >
              <line x1={X(callTs)} x2={cx} y1={Y(p0)} y2={Y(p0)} stroke="transparent" />
              <line x1={cx} x2={cx} y1={Y(p0)} y2={cy} stroke={pos ? "#22C55E" : "#EF4444"} strokeOpacity="0.5" strokeDasharray="2 3" />
              <circle cx={cx} cy={cy} r={5} fill={pos ? "#22C55E" : "#EF4444"} stroke="#111111" strokeWidth="3" />
              <rect x={lx} y={ly} width={w} height={20} rx={6} fill="#1F1F1F" stroke="#343434" />
              <text x={lx + w / 2} y={ly + 14} fontSize="11" textAnchor="middle" fontFamily="var(--font-mono)" fill={pos ? "#22C55E" : "#EF4444"}>
                {label}
              </text>
            </motion.g>
          );
        })}
        {hover && (
          <g pointerEvents="none">
            <line x1={hover.x} x2={hover.x} y1={PAD.t - 10} y2={height - PAD.b} stroke="#A3A3A3" strokeOpacity="0.4" strokeDasharray="2 3" />
            <circle cx={hover.x} cy={Y(hover.p)} r={4} fill="#F2F2F2" stroke="#111111" strokeWidth="2" />
          </g>
        )}
      </svg>
    </div>
  );
}
