"use client";
import { useMemo, useState } from "react";
import type { FaqGroup } from "@/lib/faq";
import { Faq } from "./Faq";

/** All FAQ groups with a filter box. Typing narrows the questions and opens every match. */
export function FaqBrowser({ groups }: { groups: FaqGroup[] }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return groups;
    return groups.map((g) => ({ ...g, items: g.items.filter((i) => (i.q + " " + i.a).toLowerCase().includes(t)) })).filter((g) => g.items.length);
  }, [groups, q]);
  const count = shown.reduce((n, g) => n + g.items.length, 0);
  return (
    <div>
      <div className="relative">
        <svg className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-fg-3" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5L14 14" />
        </svg>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search questions, e.g. dead, grade, Solana"
          aria-label="Search questions"
          className="h-12 w-full rounded-xl border border-border bg-surface-1 pr-4 pl-11 text-[15px] text-fg placeholder:text-fg-3 outline-none transition-colors focus:border-border-strong"
        />
      </div>
      <p className="mt-2 text-[13px] text-fg-3" aria-live="polite">
        {q ? `${count} ${count === 1 ? "question matches" : "questions match"}` : "Tip: use ↑ and ↓ to move between questions."}
      </p>
      <div className="mt-6 space-y-10">
        {shown.map((g) => (
          <section key={g.title} id={g.title.toLowerCase().replace(/\W+/g, "-")} className="scroll-mt-24">
            <h2 className="label mb-3 text-fg-3">{g.title}</h2>
            <Faq key={q ? `f-${q}` : g.title} items={g.items} defaultOpen={q ? null : 0} />
          </section>
        ))}
        {count === 0 && (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-[14px] text-fg-2">
            No question matches “{q}”. Try a simpler word, or{" "}
            <a className="text-accent hover:text-accent-hover" href="https://github.com/SannyDermawan/Shillboard/issues/new" target="_blank" rel="noreferrer">
              ask on GitHub ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
