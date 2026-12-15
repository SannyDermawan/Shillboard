import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { CallsTable } from "@/components/CallsTable";
import { ReturnHistogram, Timeline } from "@/components/Charts";
import { GradeBadge } from "@/components/GradeBadge";
import { Tilt } from "@/components/Tilt";
import { OutcomeTag, outcomeOf } from "@/components/OutcomeTag";
import { PanelTabs } from "@/components/PanelTabs";
import { SplitBar } from "@/components/SplitBar";
import { StatTile } from "@/components/StatTile";
import { Moved, PlainWords } from "@/components/PlainWords";
import { Term } from "@/components/Term";
import { WinnerRow } from "@/components/WinnerRow";
import { ChannelDetailPanels } from "@/components/ChannelDetailPanels";
import { channelDetail } from "@/lib/channel-detail";
import { getMeta } from "@/lib/data";
import { getCaller, getLeaderboard } from "@/lib/data";
import { fmtCompact, fmtPct, fmtPlainPct, signClass, utcDate } from "@/lib/format";
import { gradeKey, GRADE_STYLE } from "@/lib/grade-style";
import { median } from "@/lib/scoring/grade";
import { MIN_CALLS_FOR_GRADE } from "@/lib/scoring/constants";

export const dynamicParams = false;

export function generateStaticParams() {
  return getLeaderboard().rows.map((r) => ({ channel: r.channel }));
}

export async function generateMetadata({ params }: PageProps<"/caller/[channel]">): Promise<Metadata> {
  const { channel } = await params;
  const f = getCaller(channel);
  if (!f) return {};
  const g = f.row.stats30.grade ? `grade ${f.row.stats30.grade}` : "not graded yet";
  return {
    title: `${f.row.title} (@${f.row.username}): ${g}`,
    description: `${f.row.title} on Telegram: ${g} over the last 30 days. Median 24h return ${fmtPct(f.row.stats30.medianR24h)}, ${fmtPlainPct(
      f.row.stats30.pctDead,
    )} of called tokens died within 7 days. Every call with its chart.`,
  };
}

function pctRank(x: number | null, all: (number | null)[], higherBetter = true) {
  if (x === null) return null;
  const xs = all.filter((v): v is number => v !== null);
  if (xs.length < 2) return null;
  const better = xs.filter((v) => (higherBetter ? v < x : v > x)).length;
  return Math.round((100 * better) / (xs.length - 1));
}

export default async function CallerPage({ params }: PageProps<"/caller/[channel]">) {
  const { channel } = await params;
  const f = getCaller(channel);
  if (!f) notFound();
  const { row, calls } = f;
  const s = row.stats30;
  const young = !s.grade && s.scoredCalls >= MIN_CALLS_FOR_GRADE && (s.pctPositive7d === null || s.pctDead === null);
  const g = gradeKey(s.grade);
  const all = getLeaderboard().rows.filter((r) => r.stats30.grade);
  const mMed = median(all.map((r) => r.stats30.medianR24h).filter((v): v is number => v !== null));
  const mPos = median(all.map((r) => r.stats30.pctPositive7d).filter((v): v is number => v !== null));
  const mDead = median(all.map((r) => r.stats30.pctDead).filter((v): v is number => v !== null));
  const in30 = calls.filter((c) => c.ts >= s.windowStart && c.ts <= s.windowEnd);
  const outcomes = in30.map(outcomeOf);
  const r24 = calls.map((c) => c.r24h).filter((v): v is number => v !== null);
  const best = [...calls].filter((c) => c.peak7d !== null).sort((a, b) => (b.r24h ?? -1e9) - (a.r24h ?? -1e9)).slice(0, 5);
  const worst = [...calls].filter((c) => c.r24h !== null).sort((a, b) => (a.r24h as number) - (b.r24h as number)).slice(0, 5);
  const first = calls.length ? Math.min(...calls.map((c) => c.ts)) : null;
  const detail = channelDetail(calls, getMeta().generatedAtTs || s.windowEnd);

  const MiniCalls = ({ list, metric = "r24h" }: { list: typeof calls; metric?: "r24h" | "r7d" | "peak7d" }) => (
    <ol className="divide-y divide-border">
      {list.map((c) => (
        <li key={c.id}>
          <Link href={`/call/${c.slug}`} className="flex items-center gap-3 px-1 py-2.5 transition-colors hover:bg-surface-2">
            <span className="w-24 truncate font-semibold text-fg">${c.symbol}</span>
            <span className="num flex-1 text-[12px] text-fg-3">{utcDate(c.ts, false)}</span>
            <span className={`num w-20 text-right font-semibold ${signClass(metric === "r7d" ? c.r7d : metric === "peak7d" ? c.peak7d : c.r24h)}`}>
              {fmtPct(metric === "r7d" ? c.r7d : metric === "peak7d" ? c.peak7d : c.r24h, metric === "peak7d" ? 0 : 1)}
            </span>
            <OutcomeTag outcome={outcomeOf(c)} />
          </Link>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 sm:pt-10">
      <nav className="label mb-6 flex gap-2 text-fg-3">
        <Link href="/leaderboard" className="hover:text-fg">
          Leaderboard
        </Link>
        <span>›</span>
        <span className="text-fg-2">@{row.username}</span>
      </nav>

      <PlainWords className="mb-4">
        {s.grade ? (
          <>
            Over the last 30 days, the typical tip from {row.title} was <Moved v={s.medianR24h} plain /> one day after it was posted.{" "}
            <span className="num">{Math.round(s.pctPositive7d ?? 0)}</span> in 100 tips were in profit after a week, and{" "}
            <span className="num">{Math.round(s.pctDead ?? 0)}</span> in 100 tokens had stopped trading. That earns grade{" "}
            <span className={`font-semibold ${GRADE_STYLE[g].text}`}>{g}</span>
            {row.rank ? (
              <>
                , rank <span className="num">{row.rank}</span> of <span className="num">{all.filter((r) => r.rank).length}</span> graded channels
              </>
            ) : null}
            .
          </>
        ) : (
          <>
            {young ? (
              <>
                {row.title} has <span className="num">{s.scoredCalls}</span> <Term k="scored">calls</Term> in the last 30 days, but none is a week old yet, so the grade waits for
                their 7-day results.
              </>
            ) : (
              <>
                {row.title} has <span className="num">{s.scoredCalls}</span> finished <Term k="scored">calls</Term> in the last 30 days, and a grade needs {MIN_CALLS_FOR_GRADE}.
              </>
            )}{" "}
            {s.medianR24h !== null ? (
              <>
                So far its typical tip was <Moved v={s.medianR24h} plain /> one day after it was posted.{" "}
              </>
            ) : null}
            Every call is listed below.
          </>
        )}
      </PlainWords>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="order-2 flex flex-col rounded-xl border border-border bg-surface-1 p-6 lg:order-1">
          <div className="flex items-center gap-4">
            <Avatar name={row.title} seed={row.channel} size={72} />
            <div className="min-w-0">
              <h1 className="line-clamp-2 text-[26px] leading-tight break-words font-semibold tracking-[-0.02em] sm:text-[32px]">{row.title}</h1>
              <p className="font-mono text-[13px] text-fg-3">
                @{row.username}
                {row.group === "community" && <span className="label ml-2 rounded-full border border-border px-2 py-0.5 text-fg-2">Community-submitted</span>}
              </p>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 text-[14px]">
            <div>
              <dt className="label text-fg-3">Subscribers</dt>
              <dd className="num mt-1 text-fg">{fmtCompact(row.subscribers)}</dd>
            </div>
            <div>
              <dt className="label text-fg-3">Rank</dt>
              <dd className="num mt-1 text-fg">{row.rank ? `#${row.rank} of ${all.length}` : "Not ranked"}</dd>
            </div>
            <div>
              <dt className="label text-fg-3">Tracked since</dt>
              <dd className="num mt-1 text-fg">{first ? utcDate(first, false) : "–"}</dd>
            </div>
            <div>
              <dt className="label text-fg-3">Language</dt>
              <dd className="mt-1 text-fg">{langName(row.language)}</dd>
            </div>
          </dl>
          <div className="mt-auto flex flex-wrap gap-2 pt-6">
            <a
              href={`https://t.me/s/${row.username}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-surface-2 px-4 text-[13px] text-fg transition-colors hover:border-border-strong"
            >
              Open public channel ↗
            </a>
            <Link
              href={`/compare?c=${row.channel}`}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-surface-2 px-4 text-[13px] text-fg transition-colors hover:border-border-strong"
            >
              Compare
            </Link>
            <Link href="/for-channels" className="inline-flex h-9 items-center rounded-full px-3 text-[13px] text-fg-3 transition-colors hover:text-fg">
              Is this your channel?
            </Link>
          </div>
        </div>

        <div className="relative order-1 overflow-hidden rounded-xl border border-border bg-surface-1 p-6 lg:order-2">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-10 right-2 font-extrabold leading-none tracking-[-0.06em] select-none"
            style={{ fontSize: 320, color: GRADE_STYLE[g].hex, opacity: 0.045 }}
          >
            {g === "NA" ? "" : g}
          </span>
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex shrink-0 flex-col items-start gap-3">
              <span className="label text-fg-3">30-day grade</span>
              <Tilt className="hidden sm:block">
                <GradeBadge grade={g} score={s.score} size="xl" stamp />
              </Tilt>
              <span className="sm:hidden">
                <GradeBadge grade={g} score={s.score} size="lg" stamp />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] text-fg-2">
                {s.grade ? (
                  <>
                    Score <span className="num font-semibold text-fg">{s.score?.toFixed(1)}</span> / 100 · {GRADE_STYLE[g].label.toLowerCase()}
                  </>
                ) : (
                  <>
                    {young
                      ? `Not graded yet: its ${s.scoredCalls} calls are all under a week old, and a grade uses 7-day results.`
                      : `Not graded yet: needs ${MIN_CALLS_FOR_GRADE} scored calls in 30 days with finished 7-day windows. Has ${s.scoredCalls}.`}
                  </>
                )}
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                <StatTile
                  label="Median 24h"
                  value={<span className={signClass(s.medianR24h)}>{fmtPct(s.medianR24h)}</span>}
                  sub={pctRank(s.medianR24h, all.map((r) => r.stats30.medianR24h)) !== null ? `better than ${pctRank(s.medianR24h, all.map((r) => r.stats30.medianR24h))}% of callers` : "40% of the score"}
                  hint="Middle value of every call's return 24 hours after the post. 40% of the score, as a percentile against other graded callers."
                />
                <StatTile
                  label="Up after 7d"
                  value={fmtPlainPct(s.pctPositive7d)}
                  sub="30% of the score"
                  hint="Share of calls whose price was higher 7 days later than at entry."
                />
                <StatTile
                  label="Died"
                  value={<span className="text-dead">{fmtPlainPct(s.pctDead)}</span>}
                  sub="30% of the score"
                  hint="Share of called tokens with liquidity under $10K, or under $1K traded in the last 48 hours, when the 7-day window closed."
                />
              </div>
              <p className="mt-4 text-[12px] text-fg-3">
                Based on {s.scoredCalls} scored calls ({s.totalCalls} total) · {utcDate(s.windowStart, false)} to {utcDate(s.windowEnd, false)} ·{" "}
                <Link href="/methodology#grade" className="text-accent hover:text-accent-hover">
                  How is this graded?
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <ChannelDetailPanels d={detail} row={row} />

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface-1 p-5">
          <div className="mb-2 grid grid-cols-[1fr_auto_1fr] text-[12px]">
            <span className="label text-fg-2">@{row.username}</span>
            <span />
            <span className="label justify-self-end text-fg-3">All-caller median</span>
          </div>
          <WinnerRow label="Median 24h return" left={fmtPct(s.medianR24h)} right={fmtPct(mMed)} leftBetter={s.medianR24h === null || mMed === null ? null : s.medianR24h > mMed} />
          <WinnerRow label="Up after 7 days" left={fmtPlainPct(s.pctPositive7d)} right={fmtPlainPct(mPos)} leftBetter={s.pctPositive7d === null || mPos === null ? null : s.pctPositive7d > mPos} />
          <WinnerRow label="Tokens that died" left={fmtPlainPct(s.pctDead)} right={fmtPlainPct(mDead)} leftBetter={s.pctDead === null || mDead === null ? null : s.pctDead < mDead} />
          <WinnerRow label="Median 1h return" left={fmtPct(s.medianR1h)} right={fmtPct(median(all.map((r) => r.stats30.medianR1h).filter((v): v is number => v !== null)))} leftBetter={null} />
        </div>
        <div className="rounded-lg border border-border bg-surface-1 p-5">
          <h2 className="label text-fg-2">Outcome of calls · 30D</h2>
          <SplitBar
            className="mt-5"
            height={10}
            showLegend
            pos={outcomes.filter((o) => o === "UP" || o === "FLAT").length}
            neg={outcomes.filter((o) => o === "DOWN").length}
            dead={outcomes.filter((o) => o === "DIED").length}
          />
          <p className="mt-4 text-[13px] text-fg-3">
            Up includes flat calls (within ±5%). Calls still inside their 7-day window count by their 24h result.
          </p>
          {row.best && (
            <p className="mt-3 text-[13px] text-fg-2">
              Biggest 7-day peak:{" "}
              <Link href={`/call/${row.best.callSlug}`} className="text-fg hover:text-accent">
                ${row.best.symbol} {fmtPct(row.best.peak7d, 0)}
              </Link>{" "}
              <span className="text-fg-3">(peak, not achievable)</span>
            </p>
          )}
        </div>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <PanelTabs
          id="dist"
          tabs={[
            { key: "returns", label: "Returns", content: <ReturnHistogram values={r24} /> },
            { key: "timeline", label: "Timeline", content: <Timeline calls={calls} /> },
          ]}
        />
        <PanelTabs
          id="bw"
          tabs={[
            { key: "best", label: "Best 24h", content: <MiniCalls list={best} /> },
            { key: "best7", label: "Best 7d", content: <MiniCalls list={detail.best7d} metric="r7d" /> },
            { key: "peak", label: "Highest peak", content: <MiniCalls list={detail.bestByPeak} metric="peak7d" /> },
            { key: "worst", label: "Worst 24h", content: <MiniCalls list={worst} /> },
          ]}
        />
      </section>

      <section className="mt-4">
        <CallsTable calls={calls} />
      </section>
    </div>
  );
}

function langName(code: string) {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}
