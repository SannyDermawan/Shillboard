import type { Metadata } from "next";
import Link from "next/link";
import { CheckChannelForm } from "@/components/CheckChannelForm";
import { getLeaderboard } from "@/lib/data";

export const metadata: Metadata = {
  title: "Check a channel",
  description: "Ask Shillboard to grade any public Solana Telegram call channel. A bot reads it, prices every call with CoinGecko data and replies with a report.",
};

const ON_SITE = process.env.NEXT_PUBLIC_CHECK_API === "1";

const STEPS = [
  ["Paste the link", "Any public channel with a web preview, like t.me/examplecalls. Private groups and invite links can't be read."],
  ON_SITE
    ? ["We read every post", "Slowly, one page every 2 seconds, through the last 45 days. Every Solana token address becomes a call."]
    : ["Open the request", "The button opens a GitHub issue with the link filled in. A free GitHub account keeps spam out without us storing anything about you."],
  ["Every call is priced", "CoinGecko on-chain prices at 1 hour, 24 hours and 7 days, dead tokens included. The grade lands on a page you can keep."],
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

      <ol className="mt-10 grid gap-3 sm:grid-cols-3">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="rounded-lg border border-border bg-surface-1 p-4">
            <span className="num flex size-7 items-center justify-center rounded-full border border-border-strong text-[12px] text-fg">{i + 1}</span>
            <span className="mt-3 block font-semibold text-fg">{t}</span>
            <span className="mt-1 block text-[14px] leading-relaxed text-fg-2">{d}</span>
          </li>
        ))}
      </ol>

      <dl className="mt-6 grid gap-x-8 gap-y-3 border-t border-border pt-6 text-[14px] sm:grid-cols-3">
        {[
          ["Slower sometimes", "Up to an hour when the twice-daily refresh of every channel is already running."],
          ["Shared limit", "20 new channels a day across all visitors, to keep the data budget fair."],
          ["Where it shows", "On its own page and in the community list. It never changes the curated ranking."],
        ].map(([t, d]) => (
          <div key={t}>
            <dt className="label text-fg-3">{t}</dt>
            <dd className="mt-1.5 leading-relaxed text-fg-2">{d}</dd>
          </div>
        ))}
      </dl>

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
        channel. Channel owners can ask for corrections or removal on the{" "}
        <Link href="/for-channels" className="underline underline-offset-4 hover:text-fg">
          For channels
        </Link>{" "}
        page.
      </p>
    </div>
  );
}
