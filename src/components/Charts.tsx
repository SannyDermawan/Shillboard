"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { PublicCall } from "@/lib/public-types";
import { fmtPct, utcDate } from "@/lib/format";

const BINS = [-100, -75, -50, -25, 0, 25, 50, 100, 200, Infinity];
const BIN_LABEL = ["−100", "−75", "−50", "−25", "0", "+25", "+50", "+100", "+200"];

export function ReturnHistogram({ values }: { values: number[] }) {
  const reduce = useReducedMotion();
  const counts = BIN_LABEL.map((_, i) => values.filter((v) => v >= BINS[i] && v < BINS[i + 1]).length);
  const max = Math.max(1, ...counts);
  return (
    <div>
      <div className="flex h-[160px] items-end gap-1.5">
        {counts.map((c, i) => (
          <div key={i} className="group relative flex h-full flex-1 flex-col justify-end">
            <span className="num absolute -top-1 left-1/2 -translate-x-1/2 -translate-y-full text-[11px] text-fg-3 opacity-0 transition-opacity group-hover:opacity-100">{c}</span>
            <motion.div
              className={`rounded-t-[3px] ${BINS[i] >= 0 ? "bg-pos/70 group-hover:bg-pos" : "bg-neg/70 group-hover:bg-neg"}`}
              initial={reduce ? false : { height: 0 }}
              whileInView={{ height: `${(100 * c) / max}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
              style={{ minHeight: c ? 2 : 0, ...(reduce ? { height: `${(100 * c) / max}%` } : {}) }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5">
        {BIN_LABEL.map((l) => (
          <span key={l} className="num flex-1 text-center text-[10.5px] text-fg-3">
            {l}%
          </span>
        ))}
      </div>
      <p className="mt-3 text-[12px] text-fg-3">24h return per call, grouped. {values.length} calls with a 24h result.</p>
    </div>
  );
}

export function Timeline({ calls }: { calls: PublicCall[] }) {
  const [h, setH] = useState<PublicCall | null>(null);
  const pts = calls.filter((c) => c.r7d !== null || c.r24h !== null);
  if (pts.length < 2) return <p className="text-fg-3">Not enough calls yet.</p>;
  const W = 560;
  const HH = 180;
  const t0 = Math.min(...pts.map((c) => c.ts));
  const t1 = Math.max(...pts.map((c) => c.ts));
  const clip = (v: number) => Math.max(-100, Math.min(200, v));
  const X = (t: number) => 10 + ((t - t0) / (t1 - t0 || 1)) * (W - 20);
  const Y = (v: number) => 10 + (1 - (clip(v) + 100) / 300) * (HH - 20);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${HH}`} className="h-auto w-full" onMouseLeave={() => setH(null)}>
        <line x1={0} x2={W} y1={Y(0)} y2={Y(0)} stroke="#343434" strokeDasharray="3 4" />
        {pts.map((c) => {
          const v = (c.r7d ?? c.r24h) as number;
          const fill = c.dead ? "#737373" : v >= 0 ? "#22C55E" : "#EF4444";
          return (
            <Link key={c.id} href={`/call/${c.slug}`}>
              <circle
                cx={X(c.ts)}
                cy={Y(v)}
                r={h?.id === c.id ? 6 : 4}
                fill={fill}
                fillOpacity={0.85}
                stroke="#111111"
                strokeWidth={1.5}
                onMouseEnter={() => setH(c)}
                className="cursor-pointer transition-[r] duration-200"
              />
            </Link>
          );
        })}
      </svg>
      <div className="mt-2 min-h-[20px] text-[12px] text-fg-3">
        {h ? (
          <span className="num">
            <span className="text-fg">${h.symbol}</span> · {utcDate(h.ts)} · 7d {fmtPct(h.r7d)} {h.dead ? "· died" : ""}
          </span>
        ) : (
          "Each dot is a call: y = 7-day return (24h while the week is still open), grey = token died. Hover a dot."
        )}
      </div>
    </div>
  );
}
