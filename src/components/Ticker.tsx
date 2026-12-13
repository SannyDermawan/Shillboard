import Link from "next/link";
import type { RecentCall } from "@/lib/data";
import { fmtPct, signClass } from "@/lib/format";

/** A slow, hover-to-pause strip of the newest scored calls. Pure CSS animation. */
export function Ticker({ calls }: { calls: RecentCall[] }) {
  if (!calls.length) return null;
  const item = (c: RecentCall, k: string) => (
    <Link
      key={k}
      href={`/call/${c.slug}`}
      className="flex shrink-0 items-center gap-2 border-r border-border px-5 py-3 text-[13px] transition-colors hover:bg-surface-2"
    >
      <span className="font-medium text-fg">${c.symbol ?? "?"}</span>
      <span className="text-fg-3">by {c.callerTitle}</span>
      <span className={`num ${c.dead ? "text-dead" : signClass(c.r24h)}`}>{c.dead ? "died" : fmtPct(c.r24h)}</span>
      <span className="label text-fg-3">24h</span>
    </Link>
  );
  return (
    <div className="group relative overflow-hidden border-y border-border bg-surface-1/60 fade-mask-x">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {calls.map((c, i) => item(c, `a${i}`))}
        {calls.map((c, i) => item(c, `b${i}`))}
      </div>
    </div>
  );
}
