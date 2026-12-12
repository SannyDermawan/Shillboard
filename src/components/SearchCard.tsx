"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { fmtCompact, fmtPct, signClass } from "@/lib/format";
import { gradeKey } from "@/lib/grade-style";
import type { GradeKey } from "@/lib/grade-style";
import { Avatar } from "./Avatar";
import { GradeChip } from "./GradeBadge";

export interface SearchItem {
  channel: string;
  username: string;
  title: string;
  subscribers: number | null;
  grade: GradeKey;
  medianR24h: number | null;
}

/** Arkham-style hero search: typewriter placeholder, trending list, ↑↓ + Enter. */
export function SearchCard({ items, defaultOpen = false }: { items: SearchItem[]; defaultOpen?: boolean }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(defaultOpen);
  const [active, setActive] = useState(0);
  const [ph, setPh] = useState("");
  const box = useRef<HTMLDivElement>(null);

  // typewriter cycling through real handles
  useEffect(() => {
    if (reduce || !items.length) {
      setPh(items[0] ? `@${items[0].username}` : "");
      return;
    }
    let i = 0;
    let n = 0;
    let dir = 1;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = `@${items[i % items.length].username}`;
      n += dir;
      setPh(word.slice(0, n));
      if (dir === 1 && n === word.length) {
        dir = -1;
        t = setTimeout(tick, 1400);
        return;
      }
      if (dir === -1 && n === 0) {
        dir = 1;
        i++;
      }
      t = setTimeout(tick, dir === 1 ? 70 : 30);
    };
    t = setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, [items, reduce]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!defaultOpen && box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [defaultOpen]);

  const results = useMemo(() => {
    const n = q.trim().toLowerCase().replace(/^@/, "");
    const r = n ? items.filter((x) => x.username.toLowerCase().includes(n) || x.title.toLowerCase().includes(n)) : items;
    return r.slice(0, 7);
  }, [q, items]);

  const go = (ch: string) => router.push(`/caller/${ch}`);

  return (
    <div ref={box} className={`relative mx-auto w-full max-w-[680px] text-left ${defaultOpen ? "rounded-2xl border border-border/70 bg-surface-1/40 p-2 backdrop-blur-sm" : ""}`}>
      <div
        className={`rounded-xl border bg-surface-1 transition-[border-color,box-shadow] duration-200 ${open ? "border-border-strong shadow-[0_24px_60px_-20px_#000000cc]" : "border-border"}`}
      >
        <label className="flex h-14 items-center gap-3 px-5">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="#6B7380" strokeWidth="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
          <input
            id="caller-search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && results[active]) go(results[active].channel);
              else if (e.key === "Escape") {
                if (!defaultOpen) setOpen(false);
                (e.target as HTMLInputElement).blur();
              }
            }}
            placeholder={`Look up a caller… ${ph}`}
            aria-label="Search callers"
            className="h-full flex-1 bg-transparent text-[16px] text-fg outline-none placeholder:text-fg-3"
            autoComplete="off"
          />
          <kbd className="hidden rounded-[5px] border border-border bg-surface-2 px-1.5 font-mono text-[11px] text-fg-3 sm:inline">/</kbd>
        </label>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-border"
            >
              <div className="px-3 pt-3 pb-3">
                <div className="label px-2 pb-2 text-fg-3">{q ? "Matching callers" : "Trending callers"}</div>
                <ul className={results.length > 5 ? "fade-mask-b" : ""}>
                  {results.map((r, i) => (
                    <li key={r.channel}>
                      <button
                        type="button"
                        onMouseEnter={() => setActive(i)}
                        onClick={() => go(r.channel)}
                        className={`flex w-full items-center gap-3 rounded-[8px] px-2 py-2 text-left transition-colors duration-100 ${i === active ? "bg-surface-3" : ""}`}
                      >
                        <Avatar name={r.title} seed={r.channel} size={28} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px] font-medium text-fg">{r.title}</span>
                          <span className="block font-mono text-[11.5px] text-fg-3">
                            @{r.username} · {fmtCompact(r.subscribers)}
                          </span>
                        </span>
                        <span className={`num text-[13px] ${signClass(r.medianR24h)}`}>{fmtPct(r.medianR24h)}</span>
                        <GradeChip grade={gradeKey(r.grade === "NA" ? null : r.grade)} />
                      </button>
                    </li>
                  ))}
                  {results.length === 0 && <li className="px-2 py-3 text-[14px] text-fg-3">No tracked caller matches “{q}”.</li>}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
