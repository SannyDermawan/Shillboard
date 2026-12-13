import type { ReactNode } from "react";

/** A short "in plain words" summary for readers who don't know the jargon. */
export function PlainWords({ children, className = "", title = "In plain words" }: { children: ReactNode; className?: string; title?: string }) {
  return (
    <div className={`flex gap-3 rounded-xl border border-border bg-surface-1 px-5 py-4 ${className}`}>
      <span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-border-strong font-serif text-[13px] text-fg-2 italic">
        i
      </span>
      <div className="min-w-0">
        <div className="label text-fg-3">{title}</div>
        <div className="mt-1 text-[15px] leading-relaxed text-fg">{children}</div>
      </div>
    </div>
  );
}

/** "+12%" or "down 40%" style wording for sentences. */
export function Moved({ v, plain = false }: { v: number | null; plain?: boolean }) {
  if (v == null) return <span className="text-fg-3">not known yet</span>;
  const cls = v > 0 ? "text-pos" : v < 0 ? "text-neg" : "text-fg-2";
  if (plain)
    return (
      <span className={`font-medium ${cls}`}>
        {v >= 0 ? "up" : "down"} <span className="num">{Math.abs(v).toFixed(0)}%</span>
      </span>
    );
  return <span className={`num font-medium ${cls}`}>{`${v > 0 ? "+" : ""}${v.toFixed(0)}%`}</span>;
}
