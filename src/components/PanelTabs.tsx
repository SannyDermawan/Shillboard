"use client";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";

/** Arkham-style mono uppercase panel tabs. */
export function PanelTabs({ id, tabs, className = "" }: { id: string; tabs: { key: string; label: string; content: ReactNode }[]; className?: string }) {
  const [active, setActive] = useState(tabs[0]?.key);
  return (
    <div className={`rounded-lg border border-border bg-surface-1 ${className}`}>
      <div className="flex gap-1 border-b border-border px-2" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={active === t.key}
            onClick={() => setActive(t.key)}
            className={`label relative px-3 py-3 transition-colors ${active === t.key ? "text-fg" : "text-fg-3 hover:text-fg-2"}`}
          >
            {t.label}
            {active === t.key && (
              <motion.span layoutId={`tab-${id}`} className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-accent" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
            )}
          </button>
        ))}
      </div>
      <div className="p-4">{tabs.find((t) => t.key === active)?.content}</div>
    </div>
  );
}
