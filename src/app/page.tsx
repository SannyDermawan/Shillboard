import Link from "next/link";
import { Attribution } from "@/components/Attribution";
import { Avatar } from "@/components/Avatar";
import { CountUp } from "@/components/CountUp";
import { GradeChip } from "@/components/GradeBadge";
import { LiveDot } from "@/components/LiveDot";
import { ReportCard } from "@/components/ReportCard";
import { Reveal } from "@/components/Reveal";
import { SearchCard } from "@/components/SearchCard";
import { getLeaderboard, getMeta, getSnapshot } from "@/lib/data";
import { fmtPct, signClass } from "@/lib/format";
import { gradeKey } from "@/lib/grade-style";
import type { CallerRow } from "@/lib/public-types";

function MiniList({ title, rows, tone }: { title: string; rows: CallerRow[]; tone: "top" | "low" }) {
  return (
    <div className="rounded-lg border border-border bg-surface-1 p-2">
      <div className="flex items-center justify-between px-3 pt-2 pb-3">
        <h3 className="label text-fg-2">{title}</h3>
        <span className={`h-1.5 w-1.5 rounded-full ${tone === "top" ? "bg-grade-a" : "bg-grade-f"}`} />
      </div>
      <ol>
        {rows.map((r, i) => (
          <li key={r.channel}>
            <Link href={`/caller/${r.channel}`} className="group flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors duration-100 hover:bg-surface-2">
              <span className="num w-4 text-[13px] text-fg-3">{i + 1}</span>
              <Avatar name={r.title} seed={r.channel} size={28} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium text-fg">{r.title}</span>
                <span className="block font-mono text-[11.5px] text-fg-3">@{r.username}</span>
              </span>
              <span className={`num text-[13px] ${signClass(r.stats30.medianR24h)}`}>{fmtPct(r.stats30.medianR24h)}</span>
              <GradeChip grade={gradeKey(r.stats30.grade)} />
            </Link>
          </li>
        ))}
        {rows.length === 0 && <li className="px-3 py-6 text-[14px] text-fg-3">Not enough graded callers yet.</li>}
      </ol>
    </div>
  );
}

export default function Home() {
  const meta = getMeta();
  const { rows } = getLeaderboard();
  const snap = getSnapshot();
  const graded = rows.filter((r) => r.stats30.grade);
  const pick = (g: string) => graded.find((r) => r.stats30.grade === g);
  const samples = [pick("A") ?? graded[0], pick("C") ?? graded[Math.floor(graded.length / 2)], pick("F") ?? graded[graded.length - 1]].filter(
    (r, i, a): r is CallerRow => !!r && a.findIndex((x) => x?.channel === r.channel) === i,
  );
  const search = (graded.length ? graded : rows).map((r) => ({
    channel: r.channel,
    username: r.username,
    title: r.title,
    subscribers: r.subscribers,
    grade: gradeKey(r.stats30.grade),
    medianR24h: r.stats30.medianR24h,
  }));
  const now = meta.generatedAtTs;

  return (
    <>
      <section className="hero-glow relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(#ffffff08_1px,transparent_1px),linear-gradient(90deg,#ffffff08_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]"
        />
        <div className="relative mx-auto max-w-[1200px] px-4 pt-20 pb-14 text-center sm:px-6 sm:pt-28">
          <Reveal y={8}>
            <div className="mb-5 flex justify-center">
              <LiveDot ts={meta.generatedAtTs} now={now} />
            </div>
            <p className="label text-accent">Telegram caller report cards · Solana</p>
            <h1 className="mx-auto mt-4 max-w-[820px] text-[40px] leading-[1.05] font-medium tracking-[-0.035em] text-fg sm:text-[64px]">
              Every caller gets a grade.
            </h1>
            <p className="mx-auto mt-5 max-w-[620px] text-[17px] text-fg-2 sm:text-[18px]">
              We log every token a public Telegram channel calls, then check the price 1 hour, 24 hours and 7 days later on CoinGecko on-chain data.
              Dead tokens count too.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="label mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-fg-3">
              <span>
                <CountUp value={meta.calls} className="text-fg" /> calls tracked
              </span>
              <span className="text-border-strong">|</span>
              <span>
                <CountUp value={graded.length} className="text-fg" /> of <CountUp value={meta.channels} className="text-fg" /> callers graded
              </span>
              <span className="text-border-strong">|</span>
              <span>
                <CountUp value={meta.pctDeadAll ?? 0} decimals={0} suffix="%" className="text-fg" /> of called tokens died within 7 days
              </span>
              <span className="text-border-strong">|</span>
              <span>
                median 24h <CountUp value={meta.medianR24hAll ?? 0} decimals={1} suffix="%" signed className={signClass(meta.medianR24hAll)} />
              </span>
            </div>
          </Reveal>
          <Reveal delay={0.2} className="mt-10">
            <SearchCard items={search} defaultOpen />
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="label text-fg-3">Report cards</p>
              <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.01em]">One glance, one verdict</h2>
            </div>
            <Link href="/leaderboard" className="text-[14px] text-accent transition-colors hover:text-accent-hover">
              Full leaderboard →
            </Link>
          </div>
        </Reveal>
        <div className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
          {samples.map((r, i) => (
            <ReportCard key={r.channel} r={r} delay={0.1 + i * 0.12} />
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-[1200px] gap-4 px-4 sm:px-6 md:grid-cols-2">
        <Reveal>
          <MiniList title="Highest graded · 30D" rows={graded.slice(0, 5)} tone="top" />
        </Reveal>
        <Reveal delay={0.08}>
          <MiniList title="Lowest graded · 30D" rows={[...graded].reverse().slice(0, 5)} tone="low" />
        </Reveal>
      </section>

      <section className="mx-auto mt-24 max-w-[1200px] px-4 sm:px-6">
        <Reveal>
          <p className="label text-fg-3">How grading works</p>
          <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.01em]">Measured, not voted</h2>
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["01", "We log every call", "A call is any message in a public channel that contains a Solana token address. Ticker-only posts are ignored. A repeat within 7 days is not a new call."],
            ["02", "We check the price", "Entry is the first 1-minute candle after the message. Then we read the price at 1 hour, 24 hours and 7 days on the token's most liquid pool."],
            ["03", "We grade the caller", "40% how the median 24h return ranks against other callers, 30% share of calls up after 7 days, 30% share of tokens still alive. Needs 20 calls in 30 days."],
          ].map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 0.08}>
              <div className="h-full rounded-lg border border-border bg-surface-1 p-6">
                <span className="num text-[13px] text-accent">{n}</span>
                <h3 className="mt-3 text-[18px] font-semibold">{t}</h3>
                <p className="mt-2 text-[14px] text-fg-2">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <Link href="/methodology" className="mt-5 inline-block text-[14px] text-accent hover:text-accent-hover">
            Read the full methodology →
          </Link>
        </Reveal>
      </section>

      <section className="mx-auto mt-24 grid max-w-[1200px] gap-4 px-4 sm:px-6 md:grid-cols-2">
        <Reveal>
          <Link href="/verify" className="group block h-full rounded-xl border border-border bg-surface-1 p-7 transition-colors hover:border-border-strong">
            <p className="label text-fg-3">Tamper-evident</p>
            <h3 className="mt-2 text-[22px] font-semibold">Grades are anchored on Solana</h3>
            <p className="mt-2 text-[14px] text-fg-2">
              Every refresh hashes the leaderboard into a Merkle root and writes it to a Solana memo, so nobody can quietly rewrite a grade later. Check it yourself in
              your browser.
            </p>
            <p className="num mt-5 truncate text-[12px] text-fg-3">root {snap?.root ?? "pending first run"}</p>
            <span className="mt-4 inline-block text-[14px] text-accent group-hover:text-accent-hover">Verify a grade →</span>
          </Link>
        </Reveal>
        <Reveal delay={0.08}>
          <Link href="/api-docs" className="group block h-full rounded-xl border border-border bg-surface-1 p-7 transition-colors hover:border-border-strong">
            <p className="label text-fg-3">Open data</p>
            <h3 className="mt-2 text-[22px] font-semibold">Grades as a feed</h3>
            <pre className="num mt-4 overflow-hidden rounded-md border border-border bg-surface-2 p-4 text-[12.5px] leading-relaxed text-fg-2">
              <span className="text-fg-3">GET</span> /api/v1/leaderboard{"\n"}
              {"{"} <span className="text-fg">&quot;channel&quot;</span>: &quot;…&quot;, <span className="text-fg">&quot;grade&quot;</span>:{" "}
              <span className="text-grade-a">&quot;A&quot;</span>, <span className="text-fg">&quot;medianR24h&quot;</span>: 12.4 {"}"}
            </pre>
            <span className="mt-4 inline-block text-[14px] text-accent group-hover:text-accent-hover">API docs →</span>
          </Link>
        </Reveal>
      </section>
      <div className="mx-auto mt-10 max-w-[1200px] px-4 sm:px-6">
        <Attribution />
      </div>
    </>
  );
}
