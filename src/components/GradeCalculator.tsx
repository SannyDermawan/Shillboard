"use client";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { GRADE_CUTOFFS, WEIGHTS } from "@/lib/scoring/constants";
import { GRADE_STYLE } from "@/lib/grade-style";
import type { Grade } from "@/lib/scoring/types";
import { GradeBadge } from "./GradeBadge";

function Slider({ label, hint, value, onChange, suffix = "" }: { label: string; hint: string; value: number; onChange: (v: number) => void; suffix?: string }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[14px] text-fg">
          {label}
        </label>
        <span className="num text-[15px] text-fg">
          {value}
          {suffix}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-[var(--color-accent)]"
      />
      <div className="mt-1 text-[12px] text-fg-3">{hint}</div>
    </div>
  );
}

/** Live version of the grade formula. Moving a slider re-stamps the badge when the grade changes. */
export function GradeCalculator() {
  const [pct, setPct] = useState(60);
  const [up, setUp] = useState(45);
  const [dead, setDead] = useState(30);
  const score = WEIGHTS.medianPercentile * pct + WEIGHTS.positive7d * up + WEIGHTS.alive * (100 - dead);
  const grade = (GRADE_CUTOFFS.find((g) => score >= g.min)?.grade ?? "F") as Grade;
  return (
    <div className="grid gap-6 rounded-xl border border-border bg-surface-1 p-6 sm:grid-cols-[1fr_180px]">
      <div className="space-y-5">
        <Slider label="Median 24h return, percentile" hint="Where the caller's median 24h return ranks among all graded callers." value={pct} onChange={setPct} suffix="th" />
        <Slider label="Calls up after 7 days" hint="Share of scored calls priced above entry at day 7." value={up} onChange={setUp} suffix="%" />
        <Slider label="Calls that died" hint="Share of calls with liquidity under $10k or 48h volume under $1k at day 7." value={dead} onChange={setDead} suffix="%" />
      </div>
      <div className="flex flex-col items-center justify-center gap-3 rounded-lg bg-surface-2 p-5">
        <AnimatePresence mode="wait">
          <motion.div key={grade}>
            <GradeBadge grade={grade} size="lg" stamp delay={0} />
          </motion.div>
        </AnimatePresence>
        <div className="num text-[28px] text-fg">{score.toFixed(1)}</div>
        <div className="text-center text-[12px] text-fg-3">{GRADE_STYLE[grade].label}</div>
      </div>
      <pre className="overflow-x-auto rounded-md bg-surface-2 p-3 font-mono text-[12px] text-fg-2 sm:col-span-2">
        {`score = 0.4 × ${pct} + 0.3 × ${up} + 0.3 × (100 − ${dead}) = ${score.toFixed(1)}`}
      </pre>
    </div>
  );
}
