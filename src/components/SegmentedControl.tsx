"use client";
import { motion } from "motion/react";

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  id,
  className = "",
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  id: string;
  className?: string;
}) {
  return (
    <div role="tablist" className={`inline-flex rounded-sm border border-border bg-surface-2 p-0.5 ${className}`}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(o.value)}
            className={`label relative h-7 rounded-[5px] px-3 transition-colors duration-200 ${active ? "text-fg" : "text-fg-3 hover:text-fg-2"}`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-[5px] bg-surface-3 shadow-[inset_0_0_0_1px_#343434]"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
