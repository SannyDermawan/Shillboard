"use client";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";

const POS = {
  center: "left-1/2 -translate-x-1/2",
  start: "left-0",
  end: "right-0",
} as const;

/** Small tooltip: opens on hover and keyboard focus, toggles on tap, closes on Escape. */
export function Tip({
  children,
  content,
  className = "",
  width = 260,
  align = "center",
  side = "top",
}: {
  children: ReactNode;
  content: ReactNode;
  className?: string;
  width?: number;
  align?: keyof typeof POS;
  side?: "top" | "bottom";
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span
      className={`relative ${/(^|\s)hidden(\s|$)/.test(className) ? "" : "inline-flex"} ${className}`}
      aria-describedby={open ? id : undefined}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onPointerDown={(e) => e.pointerType === "touch" && setOpen((o) => !o)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: side === "top" ? 4 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: side === "top" ? 4 : -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none absolute z-50 ${side === "top" ? "bottom-full mb-2" : "top-full mt-2"} max-w-[calc(100vw-32px)] rounded-md bg-surface-3 p-3 text-left font-sans text-[13px] leading-snug font-normal tracking-normal normal-case text-fg-2 shadow-pop ${POS[align]}`}
            style={{ width }}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
