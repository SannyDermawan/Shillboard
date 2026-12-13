"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { GLOSSARY, type GlossaryKey } from "@/lib/glossary";

const KEY = "sb-reading-guide";

/** "How to read this table" legend. Open on the first visit, remembers when it is closed. */
export function ReadingGuide({ items }: { items: { k: GlossaryKey; label: string; good?: string }[] }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    // Reads browser-only state (URL hash / localStorage) after hydration, so the server HTML stays the same.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (localStorage.getItem(KEY) === "closed") setOpen(false);
  }, []);
  const set = (v: boolean) => {
    setOpen(v);
    localStorage.setItem(KEY, v ? "open" : "closed");
  };
  return (
    <div className="mb-5 rounded-xl border border-border bg-surface-1">
      <button onClick={() => set(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left outline-none focus-visible:bg-surface-2">
        <span className="flex items-center gap-2.5 text-[14px] font-medium text-fg">
          <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full border border-border-strong text-[11px] text-fg-2">?</span>
          How to read this table
        </span>
        <span className="text-[13px] text-fg-3">{open ? "Hide" : "Show"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
            <dl className="grid gap-px border-t border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
              {items.map((it) => (
                <div key={it.label} className="bg-surface-1 px-5 py-4">
                  <dt className="flex items-baseline justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-fg">{it.label}</span>
                    {it.good && <span className="text-[11.5px] text-fg-3">{it.good}</span>}
                  </dt>
                  <dd className="mt-1.5 text-[13px] leading-relaxed text-fg-2">{GLOSSARY[it.k].def}</dd>
                </div>
              ))}
            </dl>
            <p className="border-t border-border px-5 py-3 text-[12.5px] text-fg-3">Click a column name to sort by it. Click any row to see every call behind the grade.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
