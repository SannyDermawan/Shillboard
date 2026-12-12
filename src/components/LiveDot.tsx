"use client";
import { useEffect, useState } from "react";
import { relTime, utcDate } from "@/lib/format";

/** "Graded 2h ago" chip; relative time is computed in the browser so a static page stays honest. */
export function LiveDot({ ts }: { ts: number; now?: number }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Math.floor(Date.now() / 1000));
    const t = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 60_000);
    return () => clearInterval(t);
  }, []);
  return (
    <span
      className="label inline-flex items-center gap-2 rounded-full border border-border bg-surface-1 px-2.5 py-1 text-fg-2"
      title={ts ? utcDate(ts) : undefined}
    >
      <span className="relative inline-flex h-1.5 w-1.5">
        <span className="absolute inset-0 animate-pulse-dot rounded-full bg-pos" />
      </span>
      {!ts ? "Waiting for first run" : now ? `Graded ${relTime(ts, now)}` : `Graded ${utcDate(ts, false)}`}
    </span>
  );
}
