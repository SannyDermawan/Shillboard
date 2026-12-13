"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

export type QuickStep = { t: string; d: string; href: string; cta: string };
const DUR = 4500;

/** "New here?" strip: four steps that cover the product. Highlights one step at a time; each step is a link. */
export function QuickStart({ steps }: { steps: QuickStep[] }) {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(0);
  const [hold, setHold] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (reduce || hold || !seen) return;
    const t = setTimeout(() => setOn((s) => (s + 1) % steps.length), DUR);
    return () => clearTimeout(t);
  }, [on, hold, reduce, seen, steps.length]);

  return (
    <motion.div
      onViewportEnter={() => setSeen(true)}
      viewport={{ once: true, amount: 0.5 }}
      onMouseLeave={() => setHold(false)}
      className="rounded-2xl border border-border bg-surface-1 p-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3 pb-4">
        <div className="flex items-center gap-3">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-fg text-[13px] font-bold text-bg">?</span>
          <div>
            <div className="text-[15px] font-semibold text-fg">New here? Get it in 30 seconds.</div>
            <div className="text-[13px] text-fg-2">Four clicks show the whole product. No wallet, no sign-up.</div>
          </div>
        </div>
        <Link href="/faq" className="text-[13px] text-accent hover:text-accent-hover">
          Plain-word FAQ →
        </Link>
      </div>
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => {
          const act = on === i;
          return (
            <li key={s.t}>
              <Link
                href={s.href}
                onMouseEnter={() => {
                  setOn(i);
                  setHold(true);
                }}
                onFocus={() => {
                  setOn(i);
                  setHold(true);
                }}
                onBlur={() => setHold(false)}
                className={`group relative flex h-full flex-col overflow-hidden rounded-xl border p-4 transition-[border-color,background-color] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-fg/40 ${act ? "border-border-strong bg-surface-2" : "border-transparent hover:bg-surface-2/60"}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`num grid h-6 w-6 place-items-center rounded-full border text-[12px] transition-colors ${act ? "border-fg bg-fg text-bg" : "border-border-strong text-fg-3"}`}>{i + 1}</span>
                  <span className={`text-[14.5px] font-semibold transition-colors ${act ? "text-fg" : "text-fg-2"}`}>{s.t}</span>
                </div>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-fg-2">{s.d}</p>
                <span className={`mt-3 text-[13px] transition-colors ${act ? "text-fg" : "text-fg-3"}`}>
                  {s.cta} <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
                </span>
                {act && !reduce && (
                  <motion.span
                    key={`${on}-${hold}`}
                    aria-hidden
                    className="absolute bottom-0 left-0 h-[2px] bg-fg/70"
                    initial={{ width: "0%" }}
                    animate={{ width: hold || !seen ? "100%" : "100%" }}
                    transition={{ duration: hold || !seen ? 0 : DUR / 1000, ease: "linear" }}
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}
