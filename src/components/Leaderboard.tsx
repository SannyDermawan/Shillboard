"use client";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useMemo, useState, useEffect, useRef, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import type { CallerRow } from "@/lib/public-types";
import { fmtCompact, fmtPct, fmtPlainPct, relTime } from "@/lib/format";
import { gradeKey, type GradeKey } from "@/lib/grade-style";
import { MIN_CALLS_FOR_GRADE } from "@/lib/scoring/constants";
import { Avatar } from "./Avatar";
import { GradeBadge, GradeChip } from "./GradeBadge";
import { SegmentedControl } from "./SegmentedControl";
import { Sparkline } from "./Sparkline";
import { Tip } from "./Tip";

type Period = "30d" | "7d";
type SortKey = "score" | "median" | "pos7d" | "dead" | "calls";

const MEDAL = ["#E8C76A", "#D4D4D4", "#D9A27A"];
const PLACE = ["1st place", "2nd place", "3rd place"];

function val(r: CallerRow, k: SortKey, p: Period): number | null {
  if (p === "7d") {
    if (k === "score" || k === "median") return r.stats7.medianR24h;
    if (k === "pos7d") return r.stats7.hitRate24h;
    if (k === "calls") return r.stats7.calls;
  }
  switch (k) {
    case "score":
      return r.stats30.score;
    case "median":
      return r.stats30.medianR24h;
    case "pos7d":
      return r.stats30.pctPositive7d;
    case "dead":
      return r.stats30.pctDead;
    case "calls":
      return r.stats30.totalCalls;
  }
  return null;
}

export function HoverCardBody({ r }: { r: CallerRow }) {
  const g = gradeKey(r.stats30.grade);
  return (
    <span className="block">
      <span className="flex items-center gap-2.5">
        <Avatar name={r.title} seed={r.channel} size={32} />
        <span className="min-w-0">
          <span className="block truncate font-semibold text-fg">{r.title}</span>
          <span className="block font-mono text-[12px] text-fg-3">@{r.username}</span>
        </span>
        <GradeChip grade={g} className="ml-auto" />
      </span>
      <span className="mt-2 block text-[12px] text-fg-3">
        {fmtCompact(r.subscribers)} subscribers · last {r.spark.length} scored calls
      </span>
    </span>
  );
}

/** Signed return with an arrow, so green and red are never the only cue. */
function Move({ v, className = "" }: { v: number | null; className?: string }) {
  if (v === null || v === undefined) return <span className={`num text-fg-3 ${className}`}>–</span>;
  const up = v >= 0;
  return (
    <span className={`num inline-flex items-center gap-1 font-semibold ${up ? "text-pos" : "text-neg"} ${className}`}>
      <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden className={up ? "" : "rotate-180"}>
        <path d="M5 1.5L9 8H1z" />
      </svg>
      <span className="sr-only">{up ? "up" : "down"}</span>
      {fmtPct(v).replace(/^[+-]/, "")}
    </span>
  );
}

/** Share bar: the value fills a short track; `tone` says whether more is good or bad. */
function Share({ v, tone }: { v: number | null; tone: "good" | "bad" }) {
  if (v === null || v === undefined) return <span className="num text-fg-3">–</span>;
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative h-1.5 w-[60px] overflow-hidden rounded-full bg-surface-3">
        <motion.span
          className={`absolute inset-y-0 left-0 rounded-full ${tone === "good" ? "bg-pos" : "bg-neg/75"}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(2, v)}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </span>
      <span className="num w-9 text-[14px] text-fg">{fmtPlainPct(v)}</span>
    </span>
  );
}

const CROWN = "M4 18.5h24l2.2-11.6a1 1 0 00-1.6-.95l-6.1 4.7-5.7-8.1a1 1 0 00-1.6 0l-5.7 8.1-6.1-4.7a1 1 0 00-1.6.95L4 18.5zm.4 2.5a1 1 0 00-1 1v1.5a1 1 0 001 1h23.2a1 1 0 001-1V22a1 1 0 00-1-1H4.4z";

/** Crown medallion that sits on the card's top edge: gold, silver or bronze. */
function Crown({ place }: { place: number }) {
  const reduce = useReducedMotion();
  const c = MEDAL[place];
  const d = place === 0 ? 60 : 50;
  const w = place === 0 ? 30 : 24;
  return (
    <motion.span
      aria-hidden
      className="absolute top-0 left-1/2 z-10 flex -translate-x-1/2 items-center justify-center rounded-full"
      style={{
        width: d,
        height: d,
        top: 28 - d / 2,
        background: `radial-gradient(circle at 50% 30%, ${c}38, #0d0d0d 70%), #0d0d0d`,
        border: `1.5px solid ${c}`,
        boxShadow: `0 0 0 4px #0a0a0a, 0 6px 24px -4px ${c}${place === 0 ? "99" : "59"}`,
      }}
      initial={reduce ? false : { scale: 0.4, opacity: 0, y: -10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 16, delay: 0.25 + place * 0.08 }}
    >
      <svg width={w} height={w * 0.84} viewBox="0 0 32 27" aria-hidden>
        <defs>
          <linearGradient id={`crown${place}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
            <stop offset="45%" stopColor={c} />
            <stop offset="100%" stopColor={c} stopOpacity={0.75} />
          </linearGradient>
        </defs>
        <path d={CROWN} fill={`url(#crown${place})`} />
      </svg>
    </motion.span>
  );
}

function Podium({ rows }: { rows: CallerRow[] }) {
  const reduce = useReducedMotion();
  const top = rows.filter((r) => r.rank && r.rank <= 3).sort((a, b) => (a.rank ?? 9) - (b.rank ?? 9));
  if (top.length < 3) return null;
  // Desktop order: 2nd, 1st, 3rd, with 1st raised like a podium.
  const order = [top[1], top[0], top[2]];
  return (
    <section aria-label="Top three channels" className="mb-8 grid gap-4 md:grid-cols-3 md:items-end">
      {order.map((r) => {
        const i = (r.rank ?? 1) - 1;
        const s = r.stats30;
        const g = gradeKey(s.grade);
        return (
          <motion.div
            key={r.channel}
            className={`relative pt-7 ${i === 0 ? "order-first md:order-none md:mb-7" : ""}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 * (i === 0 ? 0 : i + 1), ease: [0.16, 1, 0.3, 1] }}
          >
            <Crown place={i} />
            <Link
              href={`/caller/${r.channel}`}
              className={`spot group relative block overflow-hidden rounded-xl border bg-surface-1 p-5 pt-8 transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:bg-surface-2 ${i === 0 ? "md:pb-9" : ""}`}
              style={{
                borderColor: `${MEDAL[i]}${i === 0 ? "b3" : "80"}`,
                borderWidth: i === 0 ? 1.5 : 1,
                boxShadow: `0 0 0 1px ${MEDAL[i]}14, 0 18px 50px -24px ${MEDAL[i]}${i === 0 ? "80" : "4d"}, inset 0 1px 0 ${MEDAL[i]}33`,
                background: `linear-gradient(180deg, ${MEDAL[i]}${i === 0 ? "17" : "0d"} 0%, transparent 45%), var(--color-surface-1)`,
              }}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-3 -bottom-10 font-extrabold leading-none tracking-[-0.06em] select-none"
                style={{ fontSize: 180, color: MEDAL[i], opacity: 0.06 }}
              >
                {i + 1}
              </span>
              <span className="relative flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] uppercase"
                  style={{ color: MEDAL[i], borderColor: `${MEDAL[i]}40`, background: `${MEDAL[i]}10` }}
                >
                  {PLACE[i]}
                </span>
                <span className="text-[12px] text-fg-3 transition-colors group-hover:text-fg">View report →</span>
              </span>
              <span className="relative mt-5 flex items-center gap-4">
                <GradeBadge grade={g} score={s.score} size="lg" stamp delay={0.2 + i * 0.1} />
                <span className="min-w-0">
                  <span className="block truncate text-[18px] font-semibold tracking-[-0.01em] text-fg">{r.title}</span>
                  <span className="block truncate font-mono text-[12px] text-fg-3">
                    @{r.username} · {fmtCompact(r.subscribers)}
                  </span>
                  <span className="num mt-1.5 block text-[13px] text-fg-3">
                    <span className="text-[17px] font-semibold text-fg">{s.score?.toFixed(1) ?? "–"}</span> / 100
                  </span>
                </span>
              </span>
              <span className={`relative mt-5 grid-cols-3 gap-2 border-t border-border pt-4 ${i === 0 ? "grid" : "hidden md:grid"}`}>
                <span>
                  <span className="block text-[11px] text-fg-3">Day after</span>
                  <Move v={s.medianR24h} className="mt-1 text-[15px]" />
                </span>
                <span>
                  <span className="block text-[11px] text-fg-3">Up at 7 days</span>
                  <span className="num mt-1 block text-[15px] font-semibold text-fg">{fmtPlainPct(s.pctPositive7d)}</span>
                </span>
                <span>
                  <span className="block text-[11px] text-fg-3">Died</span>
                  <span className="num mt-1 block text-[15px] font-semibold text-fg-2">{fmtPlainPct(s.pctDead)}</span>
                </span>
              </span>
              <span className="relative mt-4 hidden md:block">
                <Sparkline values={r.spark} width={300} height={36} className="h-9 w-full" />
              </span>
            </Link>
          </motion.div>
        );
      })}
    </section>
  );
}

type Sort = { k: SortKey; dir: 1 | -1 };

function SortHead({ k, children, tip, className = "", sort, setSort }: { k: SortKey; children: ReactNode; tip: string; className?: string; sort: Sort; setSort: (f: (s: Sort) => Sort) => void }) {
  return (
    <Tip content={tip} width={220} side="top" className={className}>
      <button
        type="button"
        onClick={() => setSort((s) => (s.k === k ? { k, dir: (s.dir * -1) as 1 | -1 } : { k, dir: k === "dead" ? 1 : -1 }))}
        className={`inline-flex items-center gap-1 text-[12px] font-medium transition-colors hover:text-fg ${sort.k === k ? "text-fg" : "text-fg-3"}`}
      >
        {children}
        <span aria-hidden className={`text-[8px] ${sort.k === k ? "opacity-100" : "opacity-0"}`}>
          {sort.dir === 1 ? "▲" : "▼"}
        </span>
      </button>
    </Tip>
  );
}

export function Leaderboard({ rows, now }: { rows: CallerRow[]; now: number }) {
  const reduce = useReducedMotion();
  const params = useSearchParams();
  const [period, setPeriod] = useState<Period>("30d");
  const [sort, setSort] = useState<Sort>({ k: "score", dir: -1 });
  const [grade, setGrade] = useState<GradeKey | null>(null);
  const [q, setQ] = useState("");
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (params.get("focus")) search.current?.focus();
  }, [params]);

  const counts = useMemo(() => {
    const c: Record<GradeKey, number> = { A: 0, B: 0, C: 0, D: 0, F: 0, NA: 0 };
    for (const r of rows) c[gradeKey(r.stats30.grade)]++;
    return c;
  }, [rows]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase().replace(/^@/, "");
    const out = rows.filter((r) => {
      if (needle && !r.username.toLowerCase().includes(needle) && !r.title.toLowerCase().includes(needle)) return false;
      if (grade && gradeKey(r.stats30.grade) !== grade) return false;
      return true;
    });
    return out.sort((a, b) => {
      const va = val(a, sort.k, period);
      const vb = val(b, sort.k, period);
      if (va === null && vb === null) return b.stats30.scoredCalls - a.stats30.scoredCalls;
      if (va === null) return 1;
      if (vb === null) return -1;
      return sort.dir * (va - vb) || b.stats30.scoredCalls - a.stats30.scoredCalls;
    });
  }, [rows, q, grade, sort, period]);

  const byScore = sort.k === "score" && sort.dir === -1 && period === "30d";
  const firstUngraded = byScore ? list.findIndex((r) => !r.stats30.grade) : -1;

  const cols = "grid-cols-[22px_minmax(0,1fr)_auto_74px] md:grid-cols-[36px_minmax(0,1fr)_118px_100px_124px_116px_52px_104px_14px]";

  return (
    <div>
      <Podium rows={rows} />

      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative min-w-[220px] lg:w-[260px]">
          <svg className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-3" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5L14 14" />
          </svg>
          <input
            id="caller-search"
            ref={search}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search a channel"
            aria-label="Search a channel"
            className="h-10 w-full rounded-md border border-border bg-surface-1 pr-3 pl-9 text-[14px] text-fg placeholder:text-fg-3 transition-colors outline-none hover:border-border-strong focus:border-fg-3"
          />
        </div>
        <div role="group" aria-label="Filter by grade" className="flex flex-1 flex-wrap items-center gap-1 rounded-md border border-border bg-surface-1 p-1">
          <button
            type="button"
            aria-pressed={grade === null}
            onClick={() => setGrade(null)}
            className={`h-8 rounded-sm px-3 text-[13px] transition-colors ${grade === null ? "bg-surface-3 text-fg" : "text-fg-3 hover:text-fg"}`}
          >
            All <span className="num text-fg-3">{rows.length}</span>
          </button>
          {(["A", "B", "C", "D", "F", "NA"] as GradeKey[]).map((g) => {
            const on = grade === g;
            const n = counts[g];
            return (
              <button
                key={g}
                type="button"
                aria-pressed={on}
                aria-label={g === "NA" ? `No grade yet, ${n}` : `Grade ${g}, ${n}`}
                disabled={n === 0}
                onClick={() => setGrade(on ? null : g)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-sm pr-2.5 pl-1 text-[13px] transition-colors disabled:opacity-30 ${on ? "bg-surface-3 text-fg" : "text-fg-2 enabled:hover:bg-surface-2 enabled:hover:text-fg"}`}
              >
                <GradeBadge grade={g} size="xs" />
                {g === "NA" && <span>No grade yet</span>}
                <span className="num text-fg-3">{n}</span>
              </button>
            );
          })}
        </div>
        <SegmentedControl
          id="period"
          value={period}
          onChange={setPeriod}
          options={[
            { value: "7d", label: "7D" },
            { value: "30d", label: "30D" },
          ]}
        />
      </div>
      {period === "7d" && <p className="mb-3 text-[13px] text-fg-3">Last 7 days, ranked by the typical result one day after a call. Grades still use 30 days.</p>}

      <div className="overflow-hidden rounded-xl border border-border bg-surface-1">
        <div className={`grid ${cols} items-center gap-3 border-b border-border bg-surface-2/60 px-3 py-2.5 sm:px-4`}>
          <span className="text-[12px] text-fg-3">#</span>
          <span className="text-[12px] font-medium text-fg-3">Channel</span>
          <SortHead sort={sort} setSort={setSort} k="score" tip="A is best. The ring fills to the 0 to 100 score behind the letter.">
            Grade
          </SortHead>
          <SortHead sort={sort} setSort={setSort} k="median" className="justify-self-end md:justify-self-start" tip="Typical price change one day after a call. Higher is better.">
            {period === "7d" ? "Day after, 7D" : "Day after"}
          </SortHead>
          <SortHead sort={sort} setSort={setSort}
            k="pos7d"
            className="hidden md:inline-flex"
            tip={period === "7d" ? "Share of calls up one day later. Higher is better." : "Share of calls still above the call price a week later. Higher is better."}
          >
            {period === "7d" ? "Up next day" : "Up at 7 days"}
          </SortHead>
          <SortHead sort={sort} setSort={setSort} k="dead" className="hidden md:inline-flex" tip="Share of called tokens with almost no trading left a week later. Lower is better.">
            Died
          </SortHead>
          <SortHead sort={sort} setSort={setSort} k="calls" className="hidden justify-self-end md:inline-flex" tip={`Calls in the window. A grade needs ${MIN_CALLS_FOR_GRADE} with a full week of results.`}>
            Calls
          </SortHead>
          <span className="hidden text-[12px] text-fg-3 md:inline">Last 20 calls</span>
          <span className="hidden md:inline" />
        </div>

        <LayoutGroup>
          <ol className="divide-y divide-border">
            <AnimatePresence initial={false}>
              {list.map((r, i) => {
                const g = gradeKey(r.stats30.grade);
                const s = r.stats30;
                const medal = byScore && r.rank && r.rank <= 3 ? r.rank - 1 : -1;
                const med = period === "7d" ? r.stats7.medianR24h : s.medianR24h;
                const pos = period === "7d" ? r.stats7.hitRate24h : s.pctPositive7d;
                const calls = period === "7d" ? r.stats7.calls : s.totalCalls;
                return (
                  <motion.li
                    key={r.channel}
                    layout={reduce ? false : "position"}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ layout: { type: "spring", stiffness: 500, damping: 38 }, duration: 0.3, delay: Math.min(i, 15) * 0.025, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {i === firstUngraded && (
                      <div className="flex items-center gap-3 border-b border-border bg-bg/40 px-4 py-2.5 text-[12px] text-fg-3">
                        <span className="h-px flex-1 bg-border" />
                        Not graded yet · needs {MIN_CALLS_FOR_GRADE} calls with a full week of results
                        <span className="h-px flex-1 bg-border" />
                      </div>
                    )}
                    <Link
                      href={`/caller/${r.channel}`}
                      className={`spot group relative grid ${cols} min-h-[68px] items-center gap-3 px-3 py-3 transition-colors duration-150 hover:bg-surface-2 sm:px-4`}
                    >
                      {medal >= 0 && <span aria-hidden className="absolute inset-y-3 left-0 w-[2px] rounded-full" style={{ background: MEDAL[medal] }} />}
                      <span className={`num text-[14px] font-semibold ${medal >= 0 ? "" : "text-fg-3"}`} style={{ color: medal >= 0 ? MEDAL[medal] : undefined }}>
                        {r.rank ?? "–"}
                      </span>
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="hidden shrink-0 sm:inline-flex">
                          <Avatar name={r.title} seed={r.channel} size={36} />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-[15px] font-semibold text-fg">{r.title}</span>
                            {r.region !== "global" && <span className="shrink-0 rounded-xs border border-border px-1 font-mono text-[10px] text-fg-3 uppercase">{r.region}</span>}
                          </span>
                          <span className="block truncate font-mono text-[12px] text-fg-3">
                            @{r.username}
                            {r.subscribers ? <span className="hidden sm:inline"> · {fmtCompact(r.subscribers)} subs</span> : null}
                          </span>
                        </span>
                      </span>
                      <span className="flex items-center gap-2.5">
                        {g === "NA" ? (
                          <>
                            <GradeBadge grade="NA" size="sm" className="md:mx-[7px]" />
                            {s.scoredCalls >= MIN_CALLS_FOR_GRADE ? (
                              <span className="hidden text-[12px] leading-tight text-fg-3 md:inline">
                                Week
                                <br />
                                pending
                              </span>
                            ) : (
                              <span className="hidden flex-col gap-1 md:flex">
                                <span className="num text-[12px] text-fg-3">
                                  {s.scoredCalls}/{MIN_CALLS_FOR_GRADE}
                                </span>
                                <span className="h-1 w-10 overflow-hidden rounded-full bg-surface-3">
                                  <span className="block h-full rounded-full bg-fg-3" style={{ width: `${(s.scoredCalls / MIN_CALLS_FOR_GRADE) * 100}%` }} />
                                </span>
                              </span>
                            )}
                          </>
                        ) : (
                          <>
                            <GradeBadge grade={g} score={s.score} size="md" stamp delay={0.1 + Math.min(i, 15) * 0.03} className="max-md:hidden" />
                            <GradeBadge grade={g} score={s.score} size="sm" className="md:hidden" />
                            <span className="num hidden text-[14px] text-fg-2 md:inline">{s.score?.toFixed(1)}</span>
                          </>
                        )}
                      </span>
                      <span className="justify-self-end md:justify-self-start">
                        <Move v={med} className="text-[15px]" />
                      </span>
                      <span className="hidden md:block">
                        <Share v={pos} tone="good" />
                      </span>
                      <span className="hidden md:block">{period === "7d" ? <span className="num text-fg-3">–</span> : <Share v={s.pctDead} tone="bad" />}</span>
                      <span className="num hidden justify-self-end text-[14px] text-fg-2 md:inline">{calls}</span>
                      <span className="hidden md:inline">
                        <Sparkline values={r.spark} width={100} height={28} />
                      </span>
                      <svg className="hidden text-fg-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-fg md:block" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M6 3l5 5-5 5" />
                      </svg>
                    </Link>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        </LayoutGroup>
        {list.length === 0 && (
          <div className="p-10 text-center text-fg-2">
            No channel matches that.{" "}
            <button
              type="button"
              className="text-fg underline underline-offset-4 hover:text-fg-2"
              onClick={() => {
                setQ("");
                setGrade(null);
              }}
            >
              Show all
            </button>
          </div>
        )}
      </div>
      {list.length > 0 && (
        <p className="mt-3 text-[12px] text-fg-3">
          Newest call {relTime(Math.max(...rows.map((r) => r.lastCallTs ?? 0)), now)} · Past performance, not financial advice ·{" "}
          <Link href="/faq#grade" className="underline underline-offset-4 hover:text-fg">
            How grades work
          </Link>
        </p>
      )}
    </div>
  );
}
