"use client";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { GRADE_STYLE, type GradeKey } from "@/lib/grade-style";
import { Avatar } from "./Avatar";
import { GradeBadge } from "./GradeBadge";
import { Term } from "./Term";
import { TokenImg } from "./TokenImg";

export type HowExample = {
  call: { slug: string; symbol: string; mint: string; image: string | null; ts: number; r1h: number | null; r24h: number | null; r7d: number | null; dead: boolean | null };
  caller: { channel: string; title: string; grade: GradeKey; score: number | null; medianR24h: number | null; medianPercentile: number | null; pctPositive7d: number | null; pctDead: number | null; scoredCalls: number };
};

const STEPS = [
  { n: "01", t: "A channel posts a token", d: "Any public post with a Solana token address counts as a call. We save the exact minute it went out." },
  { n: "02", t: "We check the price three times", d: "From the price in the first minute after the post, we measure the result after 1 hour, 24 hours and 7 days, using CoinGecko on-chain data." },
  { n: "03", t: "Thirty days of calls become one grade", d: "We combine the typical day-one result, how many calls were up after a week and how many tokens survived into a score from 0 to 100." },
];
const DUR = 6000;

const pct = (v: number | null) => (v == null ? "–" : `${v > 0 ? "+" : ""}${v.toFixed(0)}%`);
const tone = (v: number | null) => (v == null ? "text-fg-3" : v > 0 ? "text-pos" : v < 0 ? "text-neg" : "text-fg-2");
const short = (m: string) => `${m.slice(0, 4)}…${m.slice(-4)}`;
const hhmm = (ts: number) => new Date(ts * 1000).toISOString().slice(11, 16);

function StepCall({ ex }: { ex: HowExample }) {
  return (
    <div className="mx-auto w-full max-w-[380px]">
      <div className="label mb-3 text-fg-3">Telegram · public channel</div>
      <motion.div initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="rounded-2xl rounded-bl-sm border border-border bg-surface-2 p-4">
        <div className="flex items-center gap-2.5">
          <Avatar name={ex.caller.title} seed={ex.caller.channel} size={26} />
          <span className="text-[14px] font-semibold text-fg">{ex.caller.title}</span>
          <span className="num ml-auto text-[11px] text-fg-3">{hhmm(ex.call.ts)} UTC</span>
        </div>
        <p className="mt-3 text-[14px] text-fg-2">
          <span className="font-semibold text-fg">${ex.call.symbol}</span> <span className="text-fg-3">· message text shortened</span>
        </p>
        <motion.span
          initial={{ backgroundColor: "#ffffff00" }}
          animate={{ backgroundColor: ["#ffffff00", "#ffffff22", "#ffffff10"] }}
          transition={{ delay: 0.6, duration: 1.2 }}
          className="num mt-2 inline-flex rounded-md border border-border-strong px-2 py-1 text-[12.5px] text-fg"
        >
          {short(ex.call.mint)}
        </motion.span>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.4 }} className="mt-4 flex items-center gap-2 text-[13px] text-fg-2">
        <span className="grid h-5 w-5 place-items-center rounded-full bg-pos/15 text-[11px] text-pos">✓</span>
        Token address found, so this post is a <Term k="call">call</Term>
      </motion.div>
    </div>
  );
}

function StepPrice({ ex }: { ex: HowExample }) {
  const pts = [
    { k: "Entry", v: 0 as number | null, note: "first minute" },
    { k: "1 hour", v: ex.call.r1h, note: "after" },
    { k: "24 hours", v: ex.call.r24h, note: "after" },
    { k: "7 days", v: ex.call.r7d, note: "after" },
  ];
  const max = Math.max(60, ...pts.map((p) => Math.abs(p.v ?? 0)));
  return (
    <div className="w-full">
      <div className="flex items-center gap-2.5">
        <TokenImg src={ex.call.image} symbol={ex.call.symbol} size={26} className="rounded-full" />
        <span className="text-[14px] font-semibold text-fg">${ex.call.symbol}</span>
        <span className="text-[13px] text-fg-3">price compared with the <Term k="entry" side="bottom">entry</Term></span>
      </div>
      <div className="relative mt-6 grid h-[190px] grid-cols-4 items-center gap-3">
        <div aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-border-strong" />
        {pts.map((p, i) => {
          const h = Math.max(4, (Math.abs(p.v ?? 0) / max) * 82);
          const up = (p.v ?? 0) >= 0;
          return (
            <div key={p.k} className="relative flex h-full flex-col items-center justify-center">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: h }}
                transition={{ delay: 0.25 + i * 0.45, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute left-1/2 w-9 -translate-x-1/2 rounded-sm ${i === 0 ? "bg-fg-3/60" : up ? "bg-pos/70" : "bg-neg/70"} ${up ? "bottom-1/2" : "top-1/2"}`}
              />
              <motion.div
                initial={{ opacity: 0, y: up ? 6 : -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 + i * 0.45, duration: 0.3 }}
                className={`num absolute left-1/2 -translate-x-1/2 text-[15px] font-semibold ${i === 0 ? "text-fg-2" : tone(p.v)}`}
                style={up ? { bottom: `calc(50% + ${h + 6}px)` } : { top: `calc(50% + ${h + 6}px)` }}
              >
                {i === 0 ? "0%" : pct(p.v)}
              </motion.div>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-4 gap-3 border-t border-border pt-3 text-center">
        {pts.map((p) => (
          <div key={p.k}>
            <div className="text-[13px] text-fg">{p.k}</div>
            <div className="text-[11.5px] text-fg-3">{p.note}</div>
          </div>
        ))}
      </div>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.1 }} className="mt-4 text-[13px] text-fg-2">
        {ex.call.dead ? (
          <>
            By day 7 this token was <Term k="dead">dead</Term>. It still counts.
          </>
        ) : (
          <>Every call is checked the same way, winners and losers alike.</>
        )}{" "}
        <Link href={`/call/${ex.call.slug}`} className="text-accent hover:text-accent-hover">
          See this call →
        </Link>
      </motion.p>
    </div>
  );
}

function Meter({ label, term, value, good, delay, suffix = "%" }: { label: string; term: Parameters<typeof Term>[0]["k"]; value: number | null; good: "high" | "low"; delay: number; suffix?: string }) {
  const v = value ?? 0;
  const ok = good === "high" ? v >= 50 : v <= 50;
  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px]">
        <Term k={term}>{label}</Term>
        <span className="num text-fg">{value == null ? "–" : `${v.toFixed(0)}${suffix}`}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
        <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, v)}%` }} transition={{ delay, duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className={`h-full rounded-full ${ok ? "bg-pos/80" : "bg-neg/80"}`} />
      </div>
      <div className="mt-1 text-[11.5px] text-fg-3">{good === "high" ? "higher is better" : "lower is better"}</div>
    </div>
  );
}

function StepGrade({ ex }: { ex: HowExample }) {
  const c = ex.caller;
  return (
    <div className="grid w-full items-center gap-6 sm:grid-cols-[1fr_150px]">
      <div className="space-y-4">
        <div className="text-[13px] text-fg-2">
          {c.title} · {c.scoredCalls} <Term k="scored" side="bottom">scored calls</Term> in 30 days
        </div>
        <Meter label="Day-one result, rank vs other channels" term="percentile" value={c.medianPercentile} good="high" delay={0.15} suffix=" / 100" />
        <Meter label="Calls up after 7 days" term="up7d" value={c.pctPositive7d} good="high" delay={0.35} />
        <Meter label="Tokens that died" term="died" value={c.pctDead} good="low" delay={0.55} />
      </div>
      <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-2 p-4">
        <GradeBadge grade={c.grade} score={c.score} size="lg" stamp delay={1.0} />
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} className="num text-[20px] text-fg">
          {c.score?.toFixed(1) ?? "–"}
          <span className="text-[12px] text-fg-3"> / 100</span>
        </motion.div>
        <div className={`text-center text-[12px] ${GRADE_STYLE[c.grade].text}`}>{GRADE_STYLE[c.grade].label}</div>
        <Link href={`/caller/${c.channel}`} className="text-[12.5px] text-accent hover:text-accent-hover">
          Open report →
        </Link>
      </div>
    </div>
  );
}

/** Three-step explainer that plays a real call from the data: post, price checks, grade. */
export function HowItWorks({ ex }: { ex: HowExample }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (reduce || paused || !seen) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), DUR);
    return () => clearTimeout(t);
  }, [step, paused, reduce, seen]);

  return (
    <motion.div
      onViewportEnter={() => setSeen(true)}
      viewport={{ once: true, amount: 0.4 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="grid rounded-2xl border border-border bg-surface-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <div role="tablist" aria-label="How a grade is made" className="flex flex-col border-b border-border lg:border-r lg:border-b-0">
        {STEPS.map((s, i) => {
          const on = step === i;
          return (
            <button
              key={s.n}
              role="tab"
              aria-selected={on}
              aria-controls="how-panel"
              onClick={() => setStep(i)}
              className={`relative flex-1 border-b border-border px-6 py-5 text-left transition-colors last:border-b-0 hover:bg-surface-2/60 focus-visible:bg-surface-2 focus-visible:outline-none ${on ? "bg-surface-2/50" : ""}`}
            >
              <div className="flex items-baseline gap-3">
                <span className={`num text-[13px] ${on ? "text-fg" : "text-fg-3"}`}>{s.n}</span>
                <span className={`text-[16px] font-semibold ${on ? "text-fg" : "text-fg-2"}`}>{s.t}</span>
              </div>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pl-8 text-[14px] leading-relaxed text-fg-2">
                    <span className="block pt-2">{s.d}</span>
                  </motion.p>
                )}
              </AnimatePresence>
              {on && !reduce && (
                <motion.span
                  key={`bar-${step}-${paused}`}
                  aria-hidden
                  className="absolute bottom-0 left-0 h-[2px] bg-fg"
                  initial={{ width: "0%" }}
                  animate={{ width: paused || !seen ? "0%" : "100%" }}
                  transition={{ duration: paused || !seen ? 0 : DUR / 1000, ease: "linear" }}
                />
              )}
            </button>
          );
        })}
      </div>
      <div id="how-panel" role="tabpanel" className="relative flex min-h-[320px] items-center p-5 pb-12 sm:min-h-[380px] sm:p-8 sm:pb-12">
        <div aria-hidden className="hero-grid absolute inset-0 overflow-hidden rounded-b-2xl opacity-40 lg:rounded-r-2xl lg:rounded-bl-none" />
        <div className="relative w-full">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
              {step === 0 && <StepCall ex={ex} />}
              {step === 1 && <StepPrice ex={ex} />}
              {step === 2 && <StepGrade ex={ex} />}
            </motion.div>
          </AnimatePresence>
        </div>
        <span className="label absolute right-5 bottom-4 text-fg-3">Real call from the data</span>
      </div>
    </motion.div>
  );
}
