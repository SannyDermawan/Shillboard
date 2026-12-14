import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { CountUp } from "@/components/CountUp";
import { GradeChip } from "@/components/GradeBadge";
import { ReportCard } from "@/components/ReportCard";
import { Reveal } from "@/components/Reveal";
import { SearchCard } from "@/components/SearchCard";
import { BlurIn, Typewriter } from "@/components/HeroMotion";
import { HeroScene, type SceneItem } from "@/components/HeroScene";
import { Ticker } from "@/components/Ticker";
import { Faq } from "@/components/Faq";
import { GradeScale, type ScaleExample } from "@/components/GradeScale";
import { HowItWorks, type HowExample } from "@/components/HowItWorks";
import { QuickStart } from "@/components/QuickStart";
import { Term } from "@/components/Term";
import { FAQ, FAQ_TOP_IDS, faqById } from "@/lib/faq";
import type { Grade } from "@/lib/scoring/types";
import { getCaller, getLeaderboard, getMeta, getRecentCalls, getSnapshot } from "@/lib/data";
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

/** A varied wall of real calls: graded callers first, one call per channel per round. */
function sceneItems(calls: ReturnType<typeof getRecentCalls>, gradeOf: Map<string, string | null>): SceneItem[] {
  const rude = /(bitch|fuck|shit|cum|dick|cock|nig|fag|rape|porn|sex|nazi|hitler|retard|ass|ball|tit|piss)/i;
  const by = new Map<string, typeof calls>();
  for (const c of calls) {
    if (!c.mint || !/^[A-Za-z0-9._-]{1,10}$/.test(c.symbol ?? "") || rude.test(c.symbol ?? "")) continue;
    const l = by.get(c.channel) ?? [];
    if (l.length < 6) l.push(c);
    by.set(c.channel, l);
  }
  const lists = [...by.entries()].sort(([a], [b]) => Number(!gradeOf.get(a)) - Number(!gradeOf.get(b))).map(([, l]) => l);
  const out: SceneItem[] = [];
  for (let k = 0; out.length < 63 && k < 6; k++)
    for (const l of lists) {
      const c = l[k];
      if (c && out.length < 63)
        out.push({ id: c.id, caller: c.callerTitle, sym: c.symbol as string, mint: c.mint, r24h: c.r24h, dead: !!c.dead, grade: gradeOf.get(c.channel) ?? null });
    }
  return out;
}

function howExample(graded: CallerRow[]): HowExample | null {
  const order = ["C", "D", "B", "F", "A"];
  const callers = [...graded].sort((a, b) => order.indexOf(a.stats30.grade ?? "") - order.indexOf(b.stats30.grade ?? ""));
  const ok = (c: NonNullable<ReturnType<typeof getCaller>>["calls"][number]) =>
    c.status === "scored" && c.r1h != null && c.r24h != null && c.r7d != null && /^[A-Za-z0-9]{2,8}$/.test(c.symbol ?? "");
  for (const r of callers) {
    const calls = (getCaller(r.channel)?.calls ?? []).filter(ok).sort((a, b) => b.ts - a.ts);
    const c = calls.find((x) => (x.r1h ?? 0) > 5 && (x.r7d ?? 0) < (x.r1h ?? 0)) ?? calls[0];
    if (!c) continue;
    return {
      call: { slug: c.slug, symbol: c.symbol as string, mint: c.mint, image: c.image, ts: c.ts, r1h: c.r1h, r24h: c.r24h, r7d: c.r7d, dead: c.dead },
      caller: {
        channel: r.channel,
        title: r.title,
        grade: gradeKey(r.stats30.grade),
        score: r.stats30.score,
        medianR24h: r.stats30.medianR24h,
        medianPercentile: r.stats30.medianPercentile,
        pctPositive7d: r.stats30.pctPositive7d,
        pctDead: r.stats30.pctDead,
        scoredCalls: r.stats30.scoredCalls,
      },
    };
  }
  return null;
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
  const recent = getRecentCalls(24);
  const gradeOf = new Map(rows.map((r) => [r.channel, r.stats30.grade]));
  const scene = sceneItems(getRecentCalls(600), gradeOf);
  const how = howExample(graded);
  const G: Grade[] = ["A", "B", "C", "D", "F"];
  const scaleEx = Object.fromEntries(
    G.map((g) => {
      const r = graded.find((x) => x.stats30.grade === g);
      return [g, r ? ({ channel: r.channel, title: r.title, medianR24h: r.stats30.medianR24h, pctDead: r.stats30.pctDead } as ScaleExample) : null];
    }),
  ) as Record<Grade, ScaleExample>;
  const scaleCount = Object.fromEntries(G.map((g) => [g, graded.filter((x) => x.stats30.grade === g).length])) as Record<Grade, number>;
  const top = graded[0];
  const faqTop = FAQ_TOP_IDS.map(faqById).filter((x) => !!x);

  return (
    <>
      <section className="relative isolate -mt-[108px] flex min-h-[100svh] flex-col overflow-hidden md:-mt-[63px]">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 opacity-90 max-sm:opacity-60">
            <HeroScene items={scene} />
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_42%_at_50%_50%,#0a0a0a_25%,#0a0a0ac7_55%,#0a0a0a59_100%)] max-sm:bg-[radial-gradient(ellipse_85%_38%_at_50%_50%,#0a0a0a_30%,#0a0a0ae6_60%,#0a0a0a99_100%)]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bg to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-bg via-bg/80 to-transparent" />
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pt-[108px] pb-24 text-center md:pt-[63px]">
          <div>
            <BlurIn>
              <h1 className="mx-auto text-[42px] leading-[1.02] font-semibold tracking-[-0.045em] text-fg sm:text-[76px]">
                Every caller
                <br />
                <span className="text-fg-2">gets a grade.</span>
              </h1>
            </BlurIn>
            <Typewriter
              prefix="Every call checked after "
              words={["1 hour", "24 hours", "7 days"]}
              delay={0.6}
              className="mt-5 min-h-[1.5em] font-mono text-[11px] tracking-[0.16em] text-fg-2 uppercase sm:text-[13px]"
            />
            <BlurIn delay={0.3} className="mt-8 flex justify-center">
              <Link
                href="/leaderboard"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-fg px-6 text-[15px] font-medium text-bg transition-[box-shadow,transform] duration-200 hover:shadow-glow-accent active:scale-[0.97]"
              >
                See the leaderboard
                <span className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
              </Link>
            </BlurIn>
          </div>
        </div>

        <a href="#numbers" className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2.5 text-fg-3 transition-colors hover:text-fg">
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase">Scroll</span>
          <span className="relative h-9 w-px overflow-hidden bg-white/10">
            <span className="scroll-line absolute inset-0 animate-[scroll-line_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-fg" />
          </span>
        </a>
      </section>

      <section id="numbers" className="mx-auto max-w-[1200px] scroll-mt-24 px-4 pt-8 sm:px-6">
        <Reveal>
          <dl className="grid grid-cols-2 rounded-2xl border border-border bg-surface-1/70 sm:grid-cols-4">
            {[
              { id: "calls", k: <Term k="call" align="start">Calls tracked</Term>, v: <CountUp value={meta.calls} /> },
              { id: "graded", k: <Term k="grade">Callers graded</Term>, v: <><CountUp value={graded.length} /><span className="text-fg-3"> / {meta.channels}</span></> },
              { id: "dead", k: <Term k="dead">Dead by day 7</Term>, v: <CountUp value={meta.pctDeadAll ?? 0} decimals={0} suffix="%" /> },
              { id: "median", k: <Term k="median24h" width={280} align="end">Median 24h return</Term>, v: <CountUp value={meta.medianR24hAll ?? 0} decimals={1} suffix="%" signed className={signClass(meta.medianR24hAll)} /> },
            ].map((s, i) => (
              <div key={s.id} className={`spot px-5 py-6 sm:px-6 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""} border-border`}>
                <dt className="label text-fg-3">{s.k}</dt>
                <dd className="num mt-2 text-[30px] tracking-[-0.02em] text-fg">{s.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-center text-[14px] text-fg-2">
            In plain words: across every channel we follow, the typical tip was{" "}
            <span className={signClass(meta.medianR24hAll)}>
              {(meta.medianR24hAll ?? 0) < 0 ? "down" : "up"} <span className="num">{Math.abs(meta.medianR24hAll ?? 0).toFixed(0)}%</span>
            </span> a day later, and{" "}
            <span className="num text-fg">{(meta.pctDeadAll ?? 0).toFixed(0)}%</span> of the tokens had stopped trading within a week.
          </p>
        </Reveal>
        <Reveal delay={0.05} className="mt-10">
          <QuickStart
            steps={[
              { t: "See who's good", d: "The leaderboard ranks every channel by how its calls actually did.", href: "/leaderboard", cta: "Open leaderboard" },
              {
                t: "Open one channel",
                d: top ? `Every call behind ${top.title}'s grade, with prices at 1h, 24h and 7 days.` : "Every call behind a grade, with prices at 1h, 24h and 7 days.",
                href: top ? `/caller/${top.channel}` : "/leaderboard",
                cta: "See the report",
              },
              { t: "Check any channel", d: "Paste a public Telegram link. A bot posts its grade in about 15 minutes.", href: "/check", cta: "Check a channel" },
              { t: "Prove nothing changed", d: "Your browser recomputes all grades and matches them to a public Solana record.", href: "/verify", cta: "Verify on Solana" },
            ]}
          />
        </Reveal>
      </section>

      <section className="mx-auto mt-20 max-w-[1200px] px-4 sm:px-6">
        <Reveal>
          <div className="text-center">
            <p className="label text-fg-3">Look up a caller</p>
            <h2 className="mt-3 text-[30px] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[40px]">Check a channel before you follow it</h2>
            <p className="mx-auto mt-3 max-w-[560px] text-[15px] text-fg-2">Type a channel name. You get its grade and its typical result one day after a tip, before you buy anything it posts.</p>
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
              <h2 className="mt-3 text-[30px] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[40px]">One glance, one verdict</h2>
              <p className="mt-3 max-w-[560px] text-[15px] text-fg-2">Each card sums up a channel&apos;s last 30 days. A strong, a middle and a weak channel, picked from today&apos;s data.</p>
            </div>
            <Link href="/leaderboard" className="hidden shrink-0 text-[14px] whitespace-nowrap text-accent transition-colors hover:text-accent-hover sm:inline">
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

      <section id="how" className="mx-auto mt-24 max-w-[1200px] scroll-mt-24 px-4 sm:px-6">
        <Reveal>
          <p className="label text-fg-3">How grading works</p>
          <h2 className="mt-3 text-[30px] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[40px]">Measured, not voted</h2>
          <p className="mt-3 max-w-[620px] text-[15px] text-fg-2">Three steps, played with a real call from our data. Click a step, or let it run.</p>
        </Reveal>
        {how && (
          <Reveal delay={0.06} className="mt-6">
            <HowItWorks ex={how} />
          </Reveal>
        )}
        <Reveal className="mt-14">
          <h3 className="text-[22px] font-semibold tracking-[-0.02em]">What each grade means</h3>
          <p className="mt-2 max-w-[620px] text-[15px] text-fg-2">Point at a grade, or use the arrow keys, to see what it says about a channel and who has it today.</p>
        </Reveal>
        <Reveal delay={0.06} className="mt-5">
          <GradeScale examples={scaleEx} counts={scaleCount} />
        </Reveal>
        <Reveal>
          <Link href="/methodology" className="mt-5 inline-block text-[14px] text-accent hover:text-accent-hover">
            Try the grade calculator in the methodology →
          </Link>
        </Reveal>
      </section>

      <section className="mx-auto mt-24 grid max-w-[1200px] gap-4 px-4 sm:px-6 md:grid-cols-2">
        <Reveal>
          <Link href="/verify" className="spot group block h-full rounded-xl border border-border bg-surface-1 p-7 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-border-strong">
            <p className="label text-fg-3">Tamper-evident</p>
            <h3 className="mt-2 text-[22px] font-semibold">Grades are anchored on Solana</h3>
            <p className="mt-2 text-[14px] text-fg-2">
              After every refresh, all grades are turned into one short fingerprint and written into a public Solana record that nobody can edit. Your browser can
              rebuild the fingerprint and check that no grade was changed afterwards.
            </p>
            <p className="num mt-5 truncate text-[12px] text-fg-3">fingerprint {snap?.root ?? "pending first run"}</p>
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

      <section id="faq" className="mx-auto mt-28 grid max-w-[1200px] scroll-mt-24 gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <Reveal>
          <p className="label text-fg-3">FAQ</p>
          <h2 className="mt-3 text-[30px] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[40px]">Questions, in plain words</h2>
          <p className="mt-3 text-[15px] text-fg-2">New to memecoins? These six answers cover what you need to read the site.</p>
          <Link href="/faq" className="mt-5 inline-flex h-10 items-center gap-2 rounded-full border border-border-strong px-5 text-[14px] text-fg-2 transition-colors hover:border-fg-3 hover:text-fg">
            All {FAQ.reduce((n, g) => n + g.items.length, 0)} questions →
          </Link>
        </Reveal>
        <Reveal delay={0.06}>
          <Faq items={faqTop} />
        </Reveal>
      </section>

      <section className="mx-auto mt-28 max-w-[1200px] px-4 sm:px-6">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-2xl border border-border bg-surface-1 px-6 py-16 text-center sm:py-20">
            <div aria-hidden className="hero-grid absolute inset-0 -z-10 opacity-70" />
            <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(60%_70%_at_50%_0%,#ffffff12,transparent_70%)]" />
            <p className="label text-fg-3">Before the next call</p>
            <h2 className="mx-auto mt-3 max-w-[640px] text-[30px] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[44px]">Check the caller first. It takes ten seconds.</h2>
            <p className="mx-auto mt-4 max-w-[520px] text-[15px] text-fg-2">
              {meta.channels} public channels, every call priced at 1 hour, 24 hours and 7 days. Past performance, not financial advice.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/leaderboard" className="group inline-flex h-11 items-center gap-2 rounded-full bg-fg px-6 text-[15px] font-medium text-bg transition-transform duration-200 active:scale-[0.97]">
                See the leaderboard <span className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
              </Link>
              <Link href="/check" className="inline-flex h-11 items-center rounded-full border border-border-strong px-6 text-[15px] text-fg-2 transition-colors hover:border-fg-3 hover:text-fg">
                Check a channel
              </Link>
              <Link href="/compare" className="inline-flex h-11 items-center rounded-full border border-border-strong px-6 text-[15px] text-fg-2 transition-colors hover:border-fg-3 hover:text-fg">
                Compare channels
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
