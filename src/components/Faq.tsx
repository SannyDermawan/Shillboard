"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import type { FaqItem } from "@/lib/faq";

const key = (it: FaqItem, i: number) => it.id ?? `q${i}`;

/** Accordion: Up/Down/Home/End move between questions, Enter/Space opens. A #hash opens that question. */
export function Faq({ items, defaultOpen = 0 }: { items: FaqItem[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(defaultOpen === null || !items[defaultOpen] ? [] : [key(items[defaultOpen], defaultOpen)]));
  const base = useId();
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    // Reads browser-only state (URL hash / localStorage) after hydration, so the server HTML stays the same.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (h && items.some((it, i) => key(it, i) === h)) setOpen((s) => new Set(s).add(h));
  }, [items]);

  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const last = items.length - 1;
    const to = e.key === "ArrowDown" ? (i === last ? 0 : i + 1) : e.key === "ArrowUp" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (to < 0) return;
    e.preventDefault();
    btns.current[to]?.focus();
  };

  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface-1">
      {items.map((it, i) => {
        const k = key(it, i);
        const isOpen = open.has(k);
        return (
          <div key={k} id={it.id} className="scroll-mt-28">
            <h3>
              <button
                ref={(el) => {
                  btns.current[i] = el;
                }}
                id={`${base}-b${i}`}
                aria-controls={`${base}-p${i}`}
                aria-expanded={isOpen}
                onClick={() => toggle(k)}
                onKeyDown={(e) => onKey(e, i)}
                className={`group flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] transition-colors outline-none hover:bg-surface-2/60 focus-visible:bg-surface-2 ${isOpen ? "text-fg" : "text-fg/90"}`}
              >
                <span className="flex items-baseline gap-3">
                  <span className="num w-5 shrink-0 text-[12px] text-fg-3">{String(i + 1).padStart(2, "0")}</span>
                  {it.q}
                </span>
                <motion.span
                  aria-hidden
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[16px] transition-colors ${isOpen ? "border-fg/40 text-fg" : "border-border text-fg-3 group-hover:border-border-strong group-hover:text-fg"}`}
                >
                  +
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${base}-p${i}`}
                  role="region"
                  aria-labelledby={`${base}-b${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pr-5 pb-5 pl-[52px]">
                    <p className="max-w-[720px] text-[14.5px] leading-relaxed text-fg-2">{it.a}</p>
                    {it.link &&
                      (it.link.href.startsWith("http") ? (
                        <a href={it.link.href} target="_blank" rel="noreferrer" className="mt-3 inline-block text-[14px] text-accent hover:text-accent-hover">
                          {it.link.label} ↗
                        </a>
                      ) : (
                        <Link href={it.link.href} className="mt-3 inline-block text-[14px] text-accent hover:text-accent-hover">
                          {it.link.label} →
                        </Link>
                      ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
