import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { CountUp } from "@/components/CountUp";
import { GradeChip } from "@/components/GradeBadge";
import { LiveDot } from "@/components/LiveDot";
import { ReportCard } from "@/components/ReportCard";
import { Reveal } from "@/components/Reveal";
import { SearchCard } from "@/components/SearchCard";
import { HeroPaths } from "@/components/HeroPaths";
import { BlurIn, Typewriter } from "@/components/HeroMotion";
import { Ticker } from "@/components/Ticker";
import { getHeroPaths, getLeaderboard, getMeta, getRecentCalls, getSnapshot, type RecentCall } from "@/lib/data";
import { fmtPct, signClass } from "@/lib/format";
import { gradeKey } from "@/lib/grade-style";
import type { CallerRow } from "@/lib/public-types";

function MiniList({ title, rows, tone }: { title: string; rows: CallerRow[]; tone: "top" | "low" }) {
  return (
    <div className="spot rounded-lg border border-border bg-surface-1 p-2">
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

const CHIP_POS = [
  "left-[4%] top-[22%] max-md:hidden lg:left-[7%]",
  "right-[4%] top-[30%] max-sm:hidden lg:right-[7%]",
  "left-[6%] bottom-[24%] max-md:hidden lg:left-[11%]",
  "right-[6%] bottom-[20%] max-sm:bottom-[15%] max-sm:left-1/2 max-sm:right-auto max-sm:-translate-x-1/2 lg:right-[12%]",
];

function pickChips(calls: RecentCall[]): RecentCall[] {
  const up = calls.filter((c) => !c.dead && (c.r24h ?? 0) > 0);
  const down = calls.filter((c) => !c.dead && (c.r24h ?? 0) < 0);
  const dead = calls.filter((c) => c.dead);
  const out = [up[0], dead[0], down[0], up[1] ?? down[1]].filter((c): c is RecentCall => !!c);
  for (const c of calls) if (out.length < 4 && !out.includes(c)) out.push(c);
  return out.slice(0, 4);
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
  const paths = getHeroPaths(90);
  const recent = getRecentCalls(24);
  const chips = pickChips(getRecentCalls(80));
  const ended = {
    all: paths.length,
    up: paths.filter((p) => p.outcome === "up").length,
    down: paths.filter((p) => p.outcome === "down").length,
    dead: paths.filter((p) => p.outcome === "dead").length,
  };

  return (
    <>
      <section className="relative isolate -mt-[106px] flex min-h-[100svh] flex-col overflow-hidden md:-mt-[61px]">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,#ffffff12,transparent)]" />
          <div
            className="hero-mask absolute inset-x-0 top-[26%] bottom-[5%] sm:top-[20%]"
          >
            <div className="h-full w-full [mask-image:linear-gradient(180deg,transparent,#000_22%)]">
              <HeroPaths paths={paths} />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pt-[106px] pb-28 text-center sm:px-6 md:pt-[61px]">
          <div>
            <BlurIn className="mb-7 flex justify-center">
              <LiveDot ts={meta.generatedAtTs} now={now} />
            </BlurIn>
            <BlurIn delay={0.08}>
              <h1 className="mx-auto max-w-[980px] text-[44px] leading-[1.02] text-balance font-medium tracking-[-0.05em] text-fg sm:text-[88px]">
                Every caller gets a grade.
                <span className="block text-balance text-fg-3">Dead tokens count too.</span>
              </h1>
            </BlurIn>
            <Typewriter
              text="Past performance of public Solana Telegram calls"
              delay={0.7}
              className="mx-auto mt-7 min-h-[1.5em] max-w-[340px] font-mono text-[11.5px] leading-relaxed tracking-[0.22em] text-fg-2 uppercase sm:max-w-none sm:text-[13px]"
            />
            <BlurIn delay={0.35} className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
              <Link
                href="/leaderboard"
                className="group inline-flex h-[52px] items-center gap-3 rounded-full bg-fg py-1.5 pr-1.5 pl-6 text-[15px] font-medium text-bg transition-[box-shadow,transform] duration-200 hover:shadow-glow-accent active:scale-[0.97]"
              >
                See the leaderboard
                <span className="grid h-10 w-10 place-items-center rounded-full bg-bg text-fg transition-transform duration-300 group-hover:-rotate-45">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
                </span>
              </Link>
              <Link href="/methodology" className="group inline-flex items-center gap-1.5 text-[15px] text-fg-2 transition-colors hover:text-fg">
                How grading works
                <span className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
              </Link>
            </BlurIn>
          </div>
        </div>

        {chips.map((c, i) => (
          <Link
            key={c.id}
            href={`/call/${c.slug}`}
            style={{ animationDelay: `${i * -1.6}s` }}
            className={`glass float absolute z-10 flex whitespace-nowrap animate-[float-y_6s_ease-in-out_infinite] items-center gap-2.5 rounded-full py-2 pr-4 pl-3 text-[13px] transition-colors hover:border-white/25 ${CHIP_POS[i]}`}
          >
            <span className={`h-2 w-2 rounded-full ${c.dead ? "bg-dead" : (c.r24h ?? 0) >= 0 ? "bg-pos shadow-[0_0_10px_#22c55e]" : "bg-neg"}`} />
            <span className="font-medium text-fg">${c.symbol ?? "?"}</span>
            <span className="max-w-[120px] truncate text-fg-3">{c.callerTitle}</span>
            <span className={`num ${c.dead ? "text-dead" : signClass(c.r24h)}`}>{c.dead ? "died" : `${fmtPct(c.r24h)} 24h`}</span>
          </Link>
        ))}

        <div className="pointer-events-none absolute inset-x-0 bottom-7 flex items-end justify-between px-6 lg:px-10">
          <span className="label hidden items-center gap-4 text-fg-3 lg:flex">
            <span>{ended.all} real calls · 7 days after the post</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-pos" />up {ended.up}</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-neg" />down {ended.down}</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-dead" />died {ended.dead}</span>
          </span>
          <a href="#numbers" className="pointer-events-auto absolute left-1/2 flex -translate-x-1/2 flex-col items-center gap-2.5 text-fg-3 transition-colors hover:text-fg">
            <span className="label tracking-[0.3em]">Scroll</span>
            <span className="relative h-10 w-px overflow-hidden bg-white/10">
              <span className="scroll-line absolute inset-0 animate-[scroll-line_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-fg" />
            </span>
          </a>
          <span className="label hidden items-center gap-2 text-fg-3 lg:flex">
            <span className="w-6 border-t border-dashed border-fg-2" /> Entry price
          </span>
        </div>
      </section>

      <section id="numbers" className="mx-auto max-w-[1200px] scroll-mt-24 px-4 pt-8 sm:px-6">
        <Reveal>
          <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface-1/70 sm:grid-cols-4">
            {[
              { k: "Calls tracked", v: <CountUp value={meta.calls} /> },
              { k: "Callers graded", v: <><CountUp value={graded.length} /><span className="text-fg-3"> / {meta.channels}</span></> },
              { k: "Tokens dead by day 7", v: <CountUp value={meta.pctDeadAll ?? 0} decimals={0} suffix="%" /> },
              { k: "Median 24h return", v: <CountUp value={meta.medianR24hAll ?? 0} decimals={1} suffix="%" signed className={signClass(meta.medianR24hAll)} /> },
            ].map((s, i) => (
              <div key={s.k} className={`spot px-5 py-6 sm:px-6 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""} border-border`}>
                <dt className="label text-fg-3">{s.k}</dt>
                <dd className="num mt-2 text-[30px] tracking-[-0.02em] text-fg">{s.v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <section className="mx-auto mt-20 max-w-[1200px] px-4 sm:px-6">
        <Reveal>
          <div className="text-center">
            <p className="label text-fg-3">Look up a caller</p>
            <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.01em]">Check a channel before you follow it</h2>
          </div>
        </Reveal>
        <Reveal delay={0.08} className="mt-6">
          <SearchCard items={search} defaultOpen />
        </Reveal>
      </section>
      <div className="mt-20">
        <Ticker calls={recent} />
      </div>
      <div className="mb-16" />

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
              <div className="spot h-full rounded-lg border border-border bg-surface-1 p-6 transition-transform duration-300 hover:-translate-y-0.5">
                <span className="num text-[13px] text-fg-3">{n}</span>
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
          <Link href="/verify" className="spot group block h-full rounded-xl border border-border bg-surface-1 p-7 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-border-strong">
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
          <Link href="/api-docs" className="spot group block h-full rounded-xl border border-border bg-surface-1 p-7 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-border-strong">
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
    </>
  );
}
