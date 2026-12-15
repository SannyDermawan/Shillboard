"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { fmtCompact, fmtPct, signClass } from "@/lib/format";
import { gradeKey } from "@/lib/grade-style";
import type { GradeKey } from "@/lib/grade-style";
import { Avatar } from "./Avatar";
import { GradeChip } from "./GradeBadge";

const EASE = [0.22, 1, 0.36, 1] as const;
const ROW_H = 56;
const ROWS = 7;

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
    return r.slice(0, ROWS);
  }, [q, items]);

  const go = (ch: string) => router.push(`/caller/${ch}`);

  return (
    <div ref={box} className={`relative mx-auto w-full max-w-[680px] text-left ${defaultOpen ? "rounded-2xl border border-border/70 bg-surface-1/40 p-2 backdrop-blur-sm" : ""}`}>
      <div
        className={`rounded-xl border bg-surface-1 transition-[border-color,box-shadow] duration-500 ${open ? "border-border-strong shadow-[0_24px_60px_-20px_#000000cc]" : "border-border"} focus-within:border-fg-3/60`}
      >
        <label className="flex h-14 items-center gap-3 px-5">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="#737373" strokeWidth="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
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
            className="h-full flex-1 bg-transparent text-[16px] text-fg outline-none placeholder:text-fg-3 focus-visible:outline-none"
            autoComplete="off"
          />
          <kbd className="hidden rounded-[5px] border border-border bg-surface-2 px-1.5 font-mono text-[11px] text-fg-3 sm:inline">/</kbd>
        </label>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="overflow-hidden border-t border-border"
            >
              <div className="px-3 pt-3 pb-3">
                <div className="label relative h-5 px-2 text-fg-3">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={q ? "match" : "trend"}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="absolute inset-x-2 top-0"
                    >
                      {q ? `Matching callers · ${results.length}` : "Trending callers"}
                    </motion.span>
                  </AnimatePresence>
                </div>
                {/* Fixed height: the card keeps its size while you type, and only the rows change. */}
                <div className="relative mt-2" style={{ height: ROW_H * ROWS }}>
                  <ul className="relative">
                    <AnimatePresence initial={false} mode="popLayout">
                      {results.map((r, i) => (
                        <motion.li
                          key={r.channel}
                          layout={reduce ? false : "position"}
                          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, scale: 0.98, filter: "blur(4px)", transition: { duration: 0.2, ease: EASE } }}
                          transition={{ duration: 0.4, ease: EASE, delay: reduce ? 0 : Math.min(i, 6) * 0.03 }}
                        >
                          <button
                            type="button"
                            onMouseEnter={() => setActive(i)}
                            onClick={() => go(r.channel)}
                            style={{ height: ROW_H }}
                            className={`flex w-full items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-200 ${i === active ? "bg-surface-3" : ""}`}
                          >
                            <Avatar name={r.title} seed={r.channel} size={28} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[14px] font-medium text-fg">{r.title}</span>
                              <span className="block truncate font-mono text-[11.5px] text-fg-3">
                                @{r.username} · {fmtCompact(r.subscribers)}
                              </span>
                            </span>
                            <span className={`num text-[13px] ${signClass(r.medianR24h)}`}>{fmtPct(r.medianR24h)}</span>
                            <GradeChip grade={gradeKey(r.grade === "NA" ? null : r.grade)} />
                          </button>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                  <AnimatePresence>
                    {results.length === 0 && (
                      <motion.div
                        key="empty"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: EASE }}
                        className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center"
                      >
                        <span className="text-[14px] text-fg-2">No tracked caller matches “{q}”.</span>
                        <Link href="/check" className="text-[13px] text-accent hover:text-accent-hover">
                          Check that channel instead →
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <AnimatePresence>
                    {q && results.length > 0 && results.length < ROWS && (
                      <motion.div
                        key="more"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.4, delay: 0.15, ease: EASE } }}
                        exit={{ opacity: 0, transition: { duration: 0.2 } }}
                        className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 border-t border-border/60 pt-3 text-[13px] text-fg-3"
                      >
                        Not the one you want?
                        <Link href="/check" className="text-accent hover:text-accent-hover">
                          Check any public channel →
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-surface-1 to-transparent transition-opacity duration-500 ${results.length >= ROWS ? "opacity-100" : "opacity-0"}`}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
