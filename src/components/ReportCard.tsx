import Link from "next/link";
import type { CallerRow } from "@/lib/public-types";
import { fmtCompact, fmtPct, fmtPlainPct, signClass } from "@/lib/format";
import { gradeKey, GRADE_STYLE } from "@/lib/grade-style";
import { Avatar } from "./Avatar";
import { GradeBadge } from "./GradeBadge";
import { Sparkline } from "./Sparkline";

/** Landing "report card": avatar, name, big stamped grade, three stats, sparkline. */
export function ReportCard({ r, delay = 0 }: { r: CallerRow; delay?: number }) {
  const g = gradeKey(r.stats30.grade);
  return (
    <Link
      href={`/caller/${r.channel}`}
      className="spot group relative flex w-[280px] shrink-0 snap-start flex-col overflow-hidden rounded-lg border border-border bg-surface-1 p-5 transition-[border-color,transform,background-color] duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface-2 sm:w-auto"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-6 -right-4 font-extrabold leading-none tracking-[-0.06em] opacity-[0.05] select-none"
        style={{ fontSize: 180, color: GRADE_STYLE[g].hex }}
      >
        {g === "NA" ? "" : g}
      </span>
      <div className="flex items-center gap-3">
        <Avatar name={r.title} seed={r.channel} size={36} />
        <div className="min-w-0">
          <div className="truncate font-semibold text-fg">{r.title}</div>
          <div className="font-mono text-[12px] text-fg-3">
            @{r.username} · {fmtCompact(r.subscribers)}
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-end justify-between">
        <GradeBadge grade={g} score={r.stats30.score} size="lg" stamp inView delay={delay} />
        <Sparkline values={r.spark} width={120} height={40} />
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4">
        <div>
          <dt className="label text-fg-3">Med 24h</dt>
          <dd className={`num mt-1 text-[15px] font-semibold ${signClass(r.stats30.medianR24h)}`}>{fmtPct(r.stats30.medianR24h)}</dd>
        </div>
        <div>
          <dt className="label text-fg-3">Up 7d</dt>
          <dd className="num mt-1 text-[15px] font-semibold text-fg">{fmtPlainPct(r.stats30.pctPositive7d)}</dd>
        </div>
        <div>
          <dt className="label text-fg-3">Died</dt>
          <dd className="num mt-1 text-[15px] font-semibold text-dead">{fmtPlainPct(r.stats30.pctDead)}</dd>
        </div>
      </dl>
    </Link>
  );
}
