"use client";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useMemo, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import type { CallerRow } from "@/lib/public-types";
import { fmtCompact, fmtPct, fmtPlainPct, relTime, signClass } from "@/lib/format";
import { gradeKey, GRADE_STYLE, type GradeKey } from "@/lib/grade-style";
import { Avatar } from "./Avatar";
import { GradeBadge, GradeChip } from "./GradeBadge";
import { SegmentedControl } from "./SegmentedControl";
import { Sparkline } from "./Sparkline";
import { Tip } from "./Tip";

type Period = "30d" | "7d";
type SortKey = "score" | "median" | "pos7d" | "dead" | "calls" | "subs";

const MEDAL = [
  "!border-[#E8C76A40] bg-[linear-gradient(90deg,#E8C76A2E,#E8C76A0A_85%)] shadow-[inset_2px_0_0_#E8C76A]",
  "!border-[#C9D1DC33] bg-[linear-gradient(90deg,#C9D1DC21,#C9D1DC08_85%)] shadow-[inset_2px_0_0_#C9D1DC]",
  "!border-[#D9A27A38] bg-[linear-gradient(90deg,#D9A27A24,#D9A27A08_85%)] shadow-[inset_2px_0_0_#D9A27A]",
];
const MEDAL_TEXT = ["text-medal-1", "text-medal-2", "text-medal-3"];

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
    case "subs":
      return r.subscribers;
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
      <span className="mt-3 flex items-end justify-between gap-3">
        <span>
          <span className="label block text-fg-3">Median 24h</span>
          <span className={`num text-[18px] font-semibold ${signClass(r.stats30.medianR24h)}`}>{fmtPct(r.stats30.medianR24h)}</span>
        </span>
        <Sparkline values={r.spark} width={120} height={32} />
      </span>
      <span className="mt-2 block text-[12px] text-fg-3">
        {fmtCompact(r.subscribers)} subscribers · last {r.spark.length} scored calls
      </span>
    </span>
  );
}

export function Leaderboard({ rows, now, compact = false }: { rows: CallerRow[]; now: number; compact?: boolean }) {
  const reduce = useReducedMotion();
  const params = useSearchParams();
  const [period, setPeriod] = useState<Period>("30d");
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: "score", dir: -1 });
  const [grades, setGrades] = useState<Set<GradeKey>>(new Set());
  const [q, setQ] = useState("");
  const [onlyGraded, setOnlyGraded] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (params.get("focus")) search.current?.focus();
  }, [params]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase().replace(/^@/, "");
    const out = rows.filter((r) => {
      if (needle && !r.username.toLowerCase().includes(needle) && !r.title.toLowerCase().includes(needle)) return false;
      if (grades.size && !grades.has(gradeKey(r.stats30.grade))) return false;
      if (onlyGraded && !r.stats30.grade) return false;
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
  }, [rows, q, grades, onlyGraded, sort, period]);

  const Head = ({ k, children, className = "" }: { k: SortKey; children: React.ReactNode; className?: string }) => (
    <button
      type="button"
      onClick={() => setSort((s) => (s.k === k ? { k, dir: (s.dir * -1) as 1 | -1 } : { k, dir: k === "dead" ? 1 : -1 }))}
      className={`label inline-flex items-center gap-1 transition-colors hover:text-fg ${sort.k === k ? "text-fg" : "text-fg-3"} ${className}`}
    >
      {children}
      <span className={`text-[9px] ${sort.k === k ? "opacity-100" : "opacity-30"}`}>{sort.k === k && sort.dir === 1 ? "▲" : "▼"}</span>
    </button>
  );

  const cols = "grid-cols-[28px_minmax(0,1fr)_52px_86px] md:grid-cols-[40px_minmax(0,1fr)_60px_100px_120px_76px_60px_104px_16px]";

  return (
    <div>
      {!compact && (
        <div className="mb-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
              <svg className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-3" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
              <input
                id="caller-search"
                ref={search}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search callers…"
                className="h-9 w-full rounded-sm border border-border bg-surface-1 pr-3 pl-9 text-[14px] text-fg placeholder:text-fg-3 transition-colors outline-none hover:border-border-strong focus:border-accent"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(["A", "B", "C", "D", "F"] as GradeKey[]).map((g) => {
                const on = grades.has(g);
                const st = GRADE_STYLE[g];
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setGrades((s) => {
                        const n = new Set(s);
                        if (on) n.delete(g);
                        else n.add(g);
                        return n;
                      })
                    }
                    className={`h-8 w-8 rounded-sm border font-mono text-[13px] font-bold transition-colors duration-100 ${on ? `${st.soft} ${st.text} ${st.border}` : "border-border bg-surface-1 text-fg-3 hover:border-border-strong hover:text-fg-2"}`}
                  >
                    {g}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={onlyGraded}
                onClick={() => setOnlyGraded((v) => !v)}
                className={`label h-8 rounded-sm border px-3 transition-colors duration-100 ${onlyGraded ? "border-accent/50 bg-accent/12 text-fg" : "border-border bg-surface-1 text-fg-3 hover:text-fg-2"}`}
              >
                Graded only
              </button>
            </div>
            <SegmentedControl
              id="period"
              className="ml-auto"
              value={period}
              onChange={setPeriod}
              options={[
                { value: "7d", label: "7D" },
                { value: "30d", label: "30D" },
              ]}
            />
          </div>
          {period === "7d" && (
            <p className="text-[13px] text-fg-3">
              7D shows calls from the last 7 days ranked by median 24h return. Grades always use the full 30-day window, because a 7-day result needs 7 days to finish.
            </p>
          )}
        </div>
      )}

      <div className={`grid ${cols} items-center gap-3 px-4 pb-2`}>
        <span className="label text-fg-3">#</span>
        <span className="label text-fg-3">Caller</span>
        <Head k="score">Grade</Head>
        <Head k="median" className="justify-self-end">
          {period === "7d" ? "Med 24h 7D" : "Median 24h"}
        </Head>
        <span className="hidden md:inline-flex">
          <Head k="pos7d">{period === "7d" ? "24h > 0" : "Up after 7d"}</Head>
        </span>
        <span className="hidden justify-self-end md:inline-flex">
          <Head k="dead">Died</Head>
        </span>
        <span className="hidden justify-self-end md:inline-flex">
          <Head k="calls">Calls</Head>
        </span>
        <span className="label hidden text-fg-3 md:inline">Last 20</span>
        <span className="hidden md:inline" />
      </div>

      <LayoutGroup>
        <ol className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {list.map((r, i) => {
              const g = gradeKey(r.stats30.grade);
              const rank = r.rank;
              const top = sort.k === "score" && sort.dir === -1 && period === "30d" && rank && rank <= 3 ? rank - 1 : -1;
              const med = period === "7d" ? r.stats7.medianR24h : r.stats30.medianR24h;
              const pos = period === "7d" ? r.stats7.hitRate24h : r.stats30.pctPositive7d;
              const calls = period === "7d" ? r.stats7.calls : r.stats30.totalCalls;
              return (
                <motion.li
                  key={r.channel}
                  layout={reduce ? false : "position"}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    layout: { type: "spring", stiffness: 500, damping: 38 },
                    duration: 0.3,
                    delay: Math.min(i, 15) * 0.03,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <Link
                    href={`/caller/${r.channel}`}
                    className={`group grid ${cols} min-h-16 items-center gap-3 rounded-md border border-border bg-surface-1 px-4 py-2.5 transition-[background-color,border-color,transform] duration-[120ms] ease-out hover:-translate-y-px hover:border-border-strong hover:bg-surface-2 ${top >= 0 ? MEDAL[top] : ""}`}
                  >
                    <span className={`num text-[14px] font-semibold ${top >= 0 ? MEDAL_TEXT[top] : "text-fg-3"}`}>
                      {top === 0 ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-label="1st"><path d="M7 3h10v2h3v3a4 4 0 01-4 4h-.3A5 5 0 0113 15v2h3v3H8v-3h3v-2a5 5 0 01-2.7-3H8a4 4 0 01-4-4V5h3V3zm0 4H6v1a2 2 0 001 1.7V7zm10 0v2.7A2 2 0 0018 8V7h-1z" /></svg>
                      ) : (
                        rank ?? "–"
                      )}
                    </span>
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="hidden shrink-0 sm:inline-flex">
                        <Tip width={280} content={<HoverCardBody r={r} />}>
                          <Avatar name={r.title} seed={r.channel} size={36} />
                        </Tip>
                      </span>
                      <span className="shrink-0 sm:hidden">
                        <Avatar name={r.title} seed={r.channel} size={32} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-fg">{r.title}</span>
                        <span className="flex items-center gap-1.5 truncate font-mono text-[12px] text-fg-3">
                          @{r.username}
                          {r.subscribers ? <span className="hidden sm:inline">· {fmtCompact(r.subscribers)}</span> : null}
                          {r.region !== "global" && (
                            <span className="rounded-xs border border-border px-1 text-[10px] uppercase">{r.region}</span>
                          )}
                        </span>
                      </span>
                    </span>
                    <span>
                      {g === "NA" ? (
                        <Tip content={`Needs 20 scored calls in 30 days with finished 7-day windows. Has ${r.stats30.scoredCalls}.`} width={220}>
                          <span className="inline-flex items-center gap-1">
                            <GradeChip grade="NA" />
                            <span className="h-1.5 w-1.5 rounded-full bg-warn" />
                          </span>
                        </Tip>
                      ) : (
                        <GradeBadge grade={g} size={compact ? "sm" : "md"} stamp={!compact} delay={0.1 + Math.min(i, 15) * 0.03} />
                      )}
                    </span>
                    <span className={`num justify-self-end text-[15px] font-semibold ${signClass(med)}`}>{fmtPct(med)}</span>
                    <span className="hidden items-center gap-2 md:flex">
                      <span className="num w-10 text-[14px] text-fg">{fmtPlainPct(pos)}</span>
                      <span className="h-1.5 w-[52px] overflow-hidden rounded-full bg-surface-3">
                        <span className="block h-full rounded-full bg-pos/80" style={{ width: `${pos ?? 0}%` }} />
                      </span>
                    </span>
                    <span className="num hidden justify-self-end text-[14px] text-dead md:inline">
                      {period === "7d" ? "–" : r.stats30.pctDead === null ? "–" : `✕ ${fmtPlainPct(r.stats30.pctDead)}`}
                    </span>
                    <span className="num hidden justify-self-end text-[14px] text-fg-2 md:inline">{calls}</span>
                    <span className="hidden md:inline">
                      <Sparkline values={r.spark} width={100} height={28} />
                    </span>
                    <svg className="hidden text-fg-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-fg md:block" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3l5 5-5 5" /></svg>
                  </Link>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      </LayoutGroup>
      {list.length === 0 && (
        <div className="rounded-md border border-dashed border-border p-10 text-center text-fg-2">
          No callers match those filters.{" "}
          <button
            type="button"
            className="text-accent hover:text-accent-hover"
            onClick={() => {
              setQ("");
              setGrades(new Set());
              setOnlyGraded(false);
            }}
          >
            Reset filters
          </button>
        </div>
      )}
      {!compact && list.length > 0 && (
        <p className="mt-3 text-[12px] text-fg-3">
          Last call seen {list[0].lastCallTs ? relTime(Math.max(...list.map((r) => r.lastCallTs ?? 0)), now) : "–"}. Grades need at least 20 scored calls in 30 days.
        </p>
      )}
    </div>
  );
}
