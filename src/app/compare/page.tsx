import type { Metadata } from "next";
import { Suspense } from "react";
import { Attribution } from "@/components/Attribution";
import { Compare, type CompareRow } from "@/components/Compare";
import { getCaller, getLeaderboard, getMeta } from "@/lib/data";

export const metadata: Metadata = {
  title: "Compare callers",
  description: "Put up to four Solana Telegram callers side by side: grade, returns, survival and on-chain reaction.",
};

const DAY = 86400;

export default function ComparePage() {
  const meta = getMeta();
  const { rows } = getLeaderboard();
  const now = meta.generatedAtTs;
  const slim: CompareRow[] = rows.map((r) => {
    const calls = (getCaller(r.channel)?.calls ?? []).filter((c) => c.ts >= now - 30 * DAY && c.r24h !== null);
    const wins = calls.filter((c) => (c.r24h ?? 0) > 0).length;
    return {
      channel: r.channel,
      username: r.username,
      title: r.title,
      rank: r.rank,
      group: r.group ?? "curated",
      subscribers: r.subscribers,
      grade: r.stats30.grade,
      score: r.stats30.score,
      scored: r.stats30.scoredCalls,
      medianR1h: r.stats30.medianR1h,
      medianR24h: r.stats30.medianR24h,
      pctUp7d: r.stats30.pctPositive7d,
      pctDead: r.stats30.pctDead,
      winRate24h: calls.length ? (100 * wins) / calls.length : null,
      postBuyUsd: r.insights?.medianPostBuyUsd ?? null,
      holderGrowth: r.insights?.medianHolderGrowth7d ?? null,
      lastCallTs: r.lastCallTs,
    };
  });
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-[32px] leading-[1.15] font-semibold tracking-[-0.02em] sm:text-[36px]">Compare callers</h1>
      <p className="mt-2 max-w-[680px] text-fg-2">
        Pick up to four channels and see them side by side over the same 30 days. The best value in each row is marked. Copy the link to share the
        comparison.
      </p>
      <Suspense>
        <Compare rows={slim} now={now} />
      </Suspense>
      <p className="mt-6 text-[12px] text-fg-3">Past performance, not financial advice. Grades describe measured price outcomes of public posts, not the people behind them.</p>
      <Attribution className="mt-6" />
    </div>
  );
}
