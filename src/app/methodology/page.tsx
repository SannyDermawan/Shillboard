import Link from "next/link";
import type { Metadata } from "next";
import { DocToc } from "@/components/DocToc";
import { GradeBadge } from "@/components/GradeBadge";
import { GradeCalculator } from "@/components/GradeCalculator";
import { Attribution } from "@/components/Attribution";
import { getMeta } from "@/lib/data";
import { GRADE_STYLE } from "@/lib/grade-style";
import { METHODOLOGY_VERSION } from "@/lib/scoring/constants";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How Shillboard turns public Telegram calls into A to F grades with CoinGecko on-chain data, dead tokens included.",
};

const TOC = [
  { id: "call", label: "What counts as a call" },
  { id: "entry", label: "Entry price" },
  { id: "checkpoints", label: "Price checkpoints" },
  { id: "dead", label: "When a token died" },
  { id: "metrics", label: "The three metrics" },
  { id: "grades", label: "Grade thresholds" },
  { id: "try", label: "Try it" },
  { id: "sample", label: "Minimum sample" },
  { id: "limits", label: "Limitations" },
  { id: "changelog", label: "Changelog" },
];

function H2({ id, n, children }: { id: string; n: number; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 text-fg">
      <span className="num mr-3 text-[14px] text-fg-3">{String(n).padStart(2, "0")}</span>
      {children}
    </h2>
  );
}

function Formula({ children }: { children: string }) {
  return <pre className="my-4 overflow-x-auto rounded-md border border-border bg-surface-2 p-4 font-mono text-[13px] text-fg">{children}</pre>;
}

const CUTS = [
  ["A", "80 to 100"],
  ["B", "65 to 79.9"],
  ["C", "50 to 64.9"],
  ["D", "35 to 49.9"],
  ["F", "below 35"],
] as const;

export default function Methodology() {
  const meta = getMeta();
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6">
      <header className="max-w-[720px]">
        <div className="label text-accent">Methodology v{METHODOLOGY_VERSION}</div>
        <h1 className="mt-3 text-[40px] font-semibold leading-[1.05] tracking-tight text-fg sm:text-[52px]">How a caller earns a grade.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">
          Every number on Shillboard comes from public Telegram posts and CoinGecko on-chain prices. The rules are fixed in code, the same for every
          channel, and the tokens that died stay in the sample. Nothing here is financial advice: it describes past calls only.
        </p>
      </header>

      <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,720px)]">
        <DocToc items={TOC} />
        <article className="prose-doc max-w-[720px] text-[15.5px] leading-[1.75] text-fg-2">
          <H2 id="call" n={1}>What counts as a call</H2>
          <p>
            A call is a public message in a tracked channel that contains a valid Solana token address, either in the text, in a link to a chart or
            swap site, or in a button. We read channels through Telegram&apos;s public web preview, slowly and with a cache.
          </p>
          <p>
            If the same channel posts the same token again within 7 days of its last counted call, that post is not a new call. A post 7 days or more
            later counts again, because a follower acting on it would buy at the new price. Channels are capped at their {meta.maxCallsPerChannel} most
            recent calls in a {meta.backfillDays}-day window.
          </p>

          <H2 id="entry" n={2}>Entry price</H2>
          <p>
            We use the token&apos;s most liquid pool on CoinGecko on-chain (we try up to three pools). The entry price P0 is the close of the first
            1-minute candle that starts within 10 minutes after the message. If no trade happened in that window, the call is listed as &ldquo;no
            data&rdquo; and is not scored.
          </p>

          <H2 id="checkpoints" n={3}>Price checkpoints</H2>
          <p>Each call is measured at three fixed points, using the exact 1-minute price at each moment:</p>
          <Formula>{`R(h) = P(t0 + h) / P0 − 1        h ∈ { 1h, 24h, 7d }
Peak 7d = max(high within 7 days) / P0 − 1   (peak, not achievable)`}</Formula>
          <p>
            The peak is shown for context only. No one sells every token at its exact top, so the peak never feeds into a grade.
          </p>

          <H2 id="dead" n={4}>When a token died</H2>
          <p>A call counts as died when, at the end of its 7-day window, either is true:</p>
          <Formula>{`liquidity < $10,000   OR   volume in the last 48h < $1,000`}</Formula>
          <p>Dead tokens stay in every metric. Leaving them out would make every caller look better than their followers did.</p>

          <H2 id="metrics" n={5}>The three metrics</H2>
          <ul>
            <li>
              <b className="text-fg">Median 24h return</b>, as a percentile among all graded callers. The median keeps one lucky 50x from hiding
              forty losers.
            </li>
            <li>
              <b className="text-fg">Calls up after 7 days</b>: the share of scored calls priced above entry at day 7.
            </li>
            <li>
              <b className="text-fg">Calls that died</b>: the share that met the rule above.
            </li>
          </ul>
          <Formula>{`score = 0.4 × percentile(median R24h)
      + 0.3 × %up after 7d
      + 0.3 × (100 − %died)`}</Formula>

          <H2 id="grades" n={6}>Grade thresholds</H2>
          <div className="my-5 overflow-hidden rounded-xl border border-border">
            {CUTS.map(([g, range]) => (
              <div key={g} className="flex items-center gap-4 border-b border-border bg-surface-1 px-4 py-3 last:border-0">
                <GradeBadge grade={g} size="sm" />
                <span className="num w-28 text-[14px] text-fg">{range}</span>
                <span className="text-[14px] text-fg-3">{GRADE_STYLE[g].label}</span>
              </div>
            ))}
          </div>

          <H2 id="try" n={7}>Try it</H2>
          <p>Move the sliders to see how the formula turns the three metrics into a grade.</p>
          <div className="not-prose my-5">
            <GradeCalculator />
          </div>

          <H2 id="sample" n={8}>Minimum sample</H2>
          <p>
            A caller needs at least 20 scored calls in the last 30 days to get a grade. Below that the caller is listed with &ldquo;–&rdquo; and the
            raw numbers, because a handful of calls says more about luck than skill.
          </p>

          <H2 id="limits" n={9}>Limitations</H2>
          <ul>
            <li>We only see public channels and the posts Telegram&apos;s web preview shows. Deleted or edited posts may be missing.</li>
            <li>Followers who bought before the post, or seconds after it, may have done better or worse than P0.</li>
            <li>Prices come from one pool. Thin pools can print wicks that no real trade could fill.</li>
            <li>A message that only mentions a token, without recommending it, still counts as a call.</li>
            <li>Grades describe past calls. They say nothing about intent, honesty or future results.</li>
          </ul>
          <p>
            Think a call was read wrong? Use the <Link href="/for-channels#corrections">correction form</Link>. Every correction is reviewed and logged.
          </p>

          <H2 id="changelog" n={10}>Changelog</H2>
          <ul>
            <li>
              <span className="num text-fg">v1.0.0</span>, Dec 2026: first public version.
            </li>
          </ul>
          <div className="mt-10">
            <Attribution />
          </div>
        </article>
      </div>
    </div>
  );
}
