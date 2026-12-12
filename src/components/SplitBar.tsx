"use client";
import { motion, useReducedMotion } from "motion/react";

export function SplitBar({
  pos,
  neg,
  dead,
  height = 6,
  className = "",
  showLegend = false,
}: {
  pos: number;
  neg: number;
  dead: number;
  height?: number;
  className?: string;
  showLegend?: boolean;
}) {
  const reduce = useReducedMotion();
  const total = pos + neg + dead || 1;
  const parts = [
    { k: "Up", v: pos, c: "bg-pos" },
    { k: "Down", v: neg, c: "bg-neg" },
    { k: "Died", v: dead, c: "bg-dead" },
  ];
  return (
    <div className={className}>
      <div
        className="flex w-full gap-[2px] overflow-hidden rounded-full bg-surface-3"
        style={{ height }}
        title={`${pos} up · ${neg} down · ${dead} died`}
      >
        {parts.map((p, i) =>
          p.v > 0 ? (
            <motion.div
              key={p.k}
              className={`${p.c} h-full first:rounded-l-full last:rounded-r-full`}
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: `${(100 * p.v) / total}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              style={reduce ? { width: `${(100 * p.v) / total}%` } : undefined}
            />
          ) : null,
        )}
      </div>
      {showLegend && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-fg-2">
          {parts.map((p) => (
            <span key={p.k} className="inline-flex items-center gap-1.5">
              <span className={`${p.c} h-2 w-2 rounded-full`} />
              {p.k} <span className="num text-fg">{p.v}</span>
              <span className="num text-fg-3">({Math.round((100 * p.v) / total)}%)</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
