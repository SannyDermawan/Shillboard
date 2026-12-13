import type { ReactNode } from "react";
import { Tip } from "./Tip";

export function StatTile({
  label,
  value,
  sub,
  hint,
  className = "",
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  hint?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`spot rounded-md border border-border bg-surface-1 p-4 ${className}`}>
      <div className="label text-fg-3">
        {hint ? (
          <Tip content={hint}>
            <span className="cursor-help border-b border-dotted border-fg-3/60">{label}</span>
          </Tip>
        ) : (
          label
        )}
      </div>
      <div className="num mt-2 text-[26px] leading-[1.1] font-semibold tracking-[-0.01em] text-fg sm:text-[30px]">{value}</div>
      {sub && <div className="mt-1.5 text-[13px] text-fg-2">{sub}</div>}
    </div>
  );
}
