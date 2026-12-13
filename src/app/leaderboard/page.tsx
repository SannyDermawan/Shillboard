import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Attribution } from "@/components/Attribution";
import { Leaderboard } from "@/components/Leaderboard";
import { LiveDot } from "@/components/LiveDot";
import { ReadingGuide } from "@/components/ReadingGuide";
import { getLeaderboard, getMeta } from "@/lib/data";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Solana Telegram callers ranked by the measured outcome of their calls over 30 days.",
};

export default function LeaderboardPage() {
  const meta = getMeta();
  const { rows: all } = getLeaderboard();
  const rows = all.filter((r) => r.group !== "community");
  const community = all.filter((r) => r.group === "community");
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] leading-[1.15] font-semibold tracking-[-0.02em] sm:text-[36px]">Leaderboard</h1>
          <p className="mt-2 max-w-[640px] text-fg-2">
            {meta.channels} public Solana channels, {meta.calls.toLocaleString("en-US")} calls. Ranked by score over the last 30 days. Click any caller to see every
            call behind the grade.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/check" className="rounded-md border border-border px-3 py-1.5 text-[13px] text-fg-2 transition-colors hover:border-border-strong hover:text-fg">
            Check a channel
          </Link>
          <Link href="/compare" className="rounded-md border border-border px-3 py-1.5 text-[13px] text-fg-2 transition-colors hover:border-border-strong hover:text-fg">
            Compare
          </Link>
          <LiveDot ts={meta.generatedAtTs} now={meta.generatedAtTs} />
        </div>
      </div>
      <ReadingGuide
        items={[
          { k: "grade", label: "Grade", good: "A is best" },
          { k: "median24h", label: "Median 24h", good: "higher is better" },
          { k: "up7d", label: "Up after 7d", good: "higher is better" },
          { k: "died", label: "Died", good: "lower is better" },
          { k: "scored", label: "Calls", good: "20+ for a grade" },
        ]}
      />
      <Suspense>
        <Leaderboard rows={rows} now={meta.generatedAtTs} />
      </Suspense>
      {community.length > 0 && (
        <section className="mt-10">
          <h2 className="label text-fg-3">Community-submitted · not ranked</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {community.map((r) => (
              <Link key={r.channel} href={`/caller/${r.channel}`} className="flex items-center justify-between rounded-md border border-border bg-surface-1 px-4 py-3 hover:border-border-strong">
                <span className="truncate text-fg">{r.title}</span>
                <span className="num shrink-0 text-[13px] text-fg-3">{r.stats30.grade ? `Grade ${r.stats30.grade}` : "No grade yet"}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <Attribution className="mt-8" />
    </div>
  );
}
