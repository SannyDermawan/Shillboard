"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { GRADE_STYLE } from "@/lib/grade-style";
import type { Grade } from "@/lib/scoring/types";

export type ScaleExample = { channel: string; title: string; medianR24h: number | null; pctDead: number | null } | null;

const ROWS: { g: Grade; range: string; plain: string }[] = [
  { g: "A", range: "80 to 100", plain: "Most calls held up. The typical day-one result beats nearly every other channel, and few tokens died." },
  { g: "B", range: "65 to 79", plain: "Better than most channels. Still expect plenty of losing calls." },
  { g: "C", range: "50 to 64", plain: "Mixed. Roughly as many bad calls as good ones." },
  { g: "D", range: "35 to 49", plain: "Weak. Most calls lost money and many tokens died within a week." },
  { g: "F", range: "0 to 34", plain: "Followers mostly lost money. The bulk of the tokens were dead within a week." },
];

/** A to F scale. Point at, tab to or tap a grade to see what it means and a real channel that has it. */
export function GradeScale({ examples, counts }: { examples: Record<Grade, ScaleExample>; counts: Record<Grade, number> }) {
  const [sel, setSel] = useState<Grade>("C");
  const row = ROWS.find((r) => r.g === sel)!;
  const ex = examples[sel];
  const st = GRADE_STYLE[sel];
  return (
    <div className="rounded-2xl border border-border bg-surface-1 p-5 sm:p-6">
      <div role="radiogroup" aria-label="Grades" className="grid grid-cols-5 gap-2">
        {ROWS.map((r) => {
          const on = r.g === sel;
          const s = GRADE_STYLE[r.g];
          return (
            <button
              key={r.g}
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onMouseEnter={() => setSel(r.g)}
              onFocus={() => setSel(r.g)}
              onClick={() => setSel(r.g)}
              onKeyDown={(e) => {
                const i = ROWS.findIndex((x) => x.g === sel);
                const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                if (!d) return;
                e.preventDefault();
                const n = ROWS[(i + d + ROWS.length) % ROWS.length].g;
                setSel(n);
                (e.currentTarget.parentElement?.querySelectorAll("button")[ROWS.findIndex((x) => x.g === n)] as HTMLButtonElement | undefined)?.focus();
              }}
              className={`relative flex flex-col items-center rounded-xl border py-4 transition-[border-color,background-color,transform] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-fg/40 ${on ? `${s.border} ${s.soft} -translate-y-0.5` : "border-border hover:border-border-strong"}`}
            >
              <span className={`font-mono text-[28px] leading-none font-bold sm:text-[34px] ${on ? s.text : "text-fg-3"}`}>{r.g}</span>
              <span className="num mt-2 hidden text-[11px] text-fg-3 sm:block">{r.range}</span>
              <span className="num mt-1 hidden text-[11px] text-fg-3 sm:block">
                {counts[r.g]} {counts[r.g] === 1 ? "channel" : "channels"}
              </span>
            </button>
          );
        })}
      </div>
      <div className="relative mt-5 h-1.5 overflow-hidden rounded-full bg-[linear-gradient(90deg,#22c55e,#a3e635,#facc15,#fb923c,#ef4444)] opacity-80">
        <motion.span
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg bg-fg"
          animate={{ left: `${(ROWS.findIndex((r) => r.g === sel) + 0.5) * 20}%` }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={sel} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center" aria-live="polite">
          <div>
            <div className={`text-[13px] font-medium ${st.text}`}>
              Grade {sel} · {st.label} · score {row.range} · {counts[sel]} {counts[sel] === 1 ? "channel" : "channels"} today
            </div>
            <p className="mt-1 text-[15px] leading-relaxed text-fg">{row.plain}</p>
          </div>
          {ex ? (
            <Link href={`/caller/${ex.channel}`} className="group rounded-lg border border-border bg-surface-2 px-4 py-3 transition-colors hover:border-border-strong">
              <div className="label text-fg-3">Real example</div>
              <div className="mt-1 text-[14px] font-medium text-fg">{ex.title}</div>
              <div className="num mt-0.5 text-[12px] text-fg-2">
                typical day one {ex.medianR24h == null ? "–" : `${ex.medianR24h > 0 ? "+" : ""}${ex.medianR24h.toFixed(0)}%`} · {ex.pctDead?.toFixed(0) ?? "–"}% died
                <span className="ml-1 text-accent transition-transform group-hover:translate-x-0.5">→</span>
              </div>
            </Link>
          ) : (
            <div className="rounded-lg border border-dashed border-border px-4 py-3 text-[13px] text-fg-3">No channel has this grade right now.</div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
