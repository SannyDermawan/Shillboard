"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";

/** Small hover/focus tooltip (tap toggles on touch). */
export function Tip({ children, content, className = "", width = 260 }: { children: ReactNode; content: ReactNode; className?: string; width?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onClick={() => setOpen((o) => !o)}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 rounded-md bg-surface-3 p-3 text-left text-[13px] leading-snug font-normal tracking-normal normal-case text-fg-2 shadow-pop"
            style={{ width }}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
