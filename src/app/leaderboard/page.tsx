import type { Metadata } from "next";
import { Suspense } from "react";
import { Attribution } from "@/components/Attribution";
import { Leaderboard } from "@/components/Leaderboard";
import { LiveDot } from "@/components/LiveDot";
import { getLeaderboard, getMeta } from "@/lib/data";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Solana Telegram callers ranked by the measured outcome of their calls over 30 days.",
};

export default function LeaderboardPage() {
  const meta = getMeta();
  const { rows } = getLeaderboard();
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
        <LiveDot ts={meta.generatedAtTs} now={meta.generatedAtTs} />
      </div>
      <Suspense>
        <Leaderboard rows={rows} now={meta.generatedAtTs} />
      </Suspense>
      <Attribution className="mt-8" />
    </div>
  );
}
