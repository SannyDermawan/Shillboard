import type { Metadata } from "next";
import Link from "next/link";
import { Attribution } from "@/components/Attribution";
import { CheckChannelForm } from "@/components/CheckChannelForm";
import { getLeaderboard } from "@/lib/data";

export const metadata: Metadata = {
  title: "Check a channel",
  description: "Ask Shillboard to grade any public Solana Telegram call channel. A bot reads it, prices every call with CoinGecko data and replies with a report.",
};

const ON_SITE = process.env.NEXT_PUBLIC_CHECK_API === "1";

const STEPS = [
  ["Paste the link", "Any public channel with web preview, like t.me/examplecalls. Private groups and invite links cannot be read."],
  ON_SITE
    ? ["Press Grade", "No account and no wallet. You get a status page with a live timer and a link you can keep."]
    : ["Open the request", "The button opens a GitHub issue with the link filled in. You need a free GitHub account; that keeps spam out without us storing anything about you."],
  ["The bot reads the channel", "It reads t.me/s/ slowly (one page every 2 seconds) and finds every Solana token address in the last 45 days of posts."],
  ["Every call is priced", "CoinGecko on-chain data gives the price 1 hour, 24 hours and 7 days later, whether the token died, and the buying around the post."],
  [ON_SITE ? "You get the grade" : "You get a reply", ON_SITE ? "The grade appears on the status page with a link to the full report. Usually about 15 minutes." : "The issue gets a comment with the grade and a link to the full report, then closes. This page tracks it live with a timer. Usually about 15 minutes."],
] as const;

export default function CheckPage() {
  const { rows } = getLeaderboard();
  const known = Object.fromEntries(rows.map((r) => [r.channel, { title: r.title, group: r.group ?? "curated" }]));
  const community = rows.filter((r) => r.group === "community");
  return (
    <div className="mx-auto max-w-[860px] px-4 pt-12 sm:px-6">
      <header>
        <div className="label text-fg-3">Check a channel</div>
        <h1 className="mt-3 text-[40px] leading-[1.05] font-semibold tracking-tight text-fg sm:text-[52px]">Is that channel any good?</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">
          Someone sent you a call group. Before you follow it, ask Shillboard to grade it. You get the same report card as the channels on the
          leaderboard, built from what its past calls actually did.
        </p>
      </header>

      <div className="mt-8">
        <CheckChannelForm known={known} />
      </div>

      <ol className="mt-10 grid gap-3">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="flex gap-4 rounded-lg border border-border bg-surface-1 p-4">
            <span className="num flex size-8 shrink-0 items-center justify-center rounded-full border border-border-strong text-[13px] text-fg">{i + 1}</span>
            <span>
              <span className="block font-semibold text-fg">{t}</span>
              <span className="mt-1 block text-[14px] leading-relaxed text-fg-2">{d}</span>
            </span>
          </li>
        ))}
      </ol>

      <section className="mt-10 grid gap-3 sm:grid-cols-3">
        {[
          ["How long", "About 15 minutes. Up to an hour if a scheduled refresh of every channel is already running."],
          ["Limits", "3 channels per visitor a day and 20 new channels a day, to keep the data budget fair."],
          ["Where it shows", "On its own page and in the community-submitted list. It never changes the curated ranking."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-lg border border-border bg-surface-1 p-4">
            <div className="label text-fg-3">{t}</div>
            <p className="mt-2 text-[14px] leading-relaxed text-fg-2">{d}</p>
          </div>
        ))}
      </section>

      {community.length > 0 && (
        <section className="mt-10">
          <h2 className="label text-fg-3">Community-submitted so far</h2>
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface-1">
            {community.map((r) => (
              <li key={r.channel}>
                <Link href={`/caller/${r.channel}`} className="flex items-center justify-between px-4 py-3 hover:bg-surface-2">
                  <span className="text-fg">{r.title}</span>
                  <span className="num text-[13px] text-fg-3">{r.stats30.grade ? `Grade ${r.stats30.grade}` : `${r.totalTracked} calls, no grade yet`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 text-[13px] leading-relaxed text-fg-3">
        A grade describes how the tokens in public posts moved after they were posted, dead tokens included. It is not a judgement of the people behind a
        channel. Past performance, not financial advice. Channel owners can ask for corrections or removal on the{" "}
        <Link href="/for-channels" className="underline underline-offset-4 hover:text-fg">
          For channels
        </Link>{" "}
        page.
      </p>
      <Attribution className="mt-8" />
    </div>
  );
}
