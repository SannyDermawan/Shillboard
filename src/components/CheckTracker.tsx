"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { GradeBadge } from "@/components/GradeBadge";
import { MIN_CALLS_FOR_GRADE } from "@/lib/scoring/constants";
import {
  EXPECTED_MS,
  GH_REPO,
  SLOW_MS,
  clock,
  findIssue,
  parseResult,
  phaseOf,
  resultFromRow,
  type ApiStatus,
  type CheckResult,
  type GhComment,
  type GhIssue,
  type TrackPhase,
} from "@/lib/check-status";

/** A request this browser started. `id` is set for on-site requests, `issue` for GitHub-issue ones. */
export type TrackedCheck = { user: string; startedAt: number; id?: string; issue?: number };
export const STORE = "shillboard.check";

export function saveTracked(c: TrackedCheck | null) {
  try {
    if (c) localStorage.setItem(STORE, JSON.stringify(c));
    else localStorage.removeItem(STORE);
  } catch {}
}

const FINAL: TrackPhase[] = ["done", "rejected", "later", "failed"];

type View = {
  user: string | null;
  phase: TrackPhase;
  from: number;
  to: number | null;
  result: CheckResult | null;
  busy: boolean;
  checkedAt: number | null;
  problem: string | null;
  issueUrl: string | null;
  shareUrl: string | null;
};

/* ------------------------------------------------------------------ on-site requests (Vercel) */

/** Polls GET /api/check/{id}. The state comes from the server, so any browser with the link sees the same. */
export function ApiTracker({ id, user, startedAt, onClear, shareable = true }: { id: string; user?: string; startedAt?: number; onClear?: () => void; shareable?: boolean }) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const [s, setS] = useState<ApiStatus | null>(null);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [first] = useState(() => Date.now());

  const poll = useCallback(async () => {
    try {
      const r = await fetch(`${base}/api/check/${id}`, { cache: "no-store" });
      if (r.status === 404) return setProblem("This status link is not valid.");
      if (!r.ok) throw new Error(String(r.status));
      setS((await r.json()) as ApiStatus);
      setProblem(null);
    } catch {
      setProblem("Could not reach the status service. Retrying.");
    } finally {
      setCheckedAt(Date.now());
    }
  }, [base, id]);

  const lost = s?.phase === "unknown" && !startedAt && checkedAt !== null && checkedAt - first > 3 * 60_000;
  const phase: TrackPhase = !s || s.phase === "unknown" ? (lost ? "failed" : "starting") : s.phase;
  const final = FINAL.includes(phase);

  useEffect(() => {
    if (final) return;
    const t = setTimeout(poll, checkedAt === null ? 0 : phase === "starting" ? 5_000 : 15_000);
    const onVis = () => document.visibilityState === "visible" && poll();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [poll, final, checkedAt, phase]);

  const view: View = {
    user: s?.channel ?? user ?? null,
    phase,
    from: s?.startedAt ? Date.parse(s.startedAt) : (startedAt ?? first),
    to: final && s?.finishedAt ? Date.parse(s.finishedAt) : null,
    result: s?.row
      ? resultFromRow(s.row)
      : phase === "failed"
        ? { kind: "note", text: lost ? "No request with this link was found. Status links last three days." : "The check stopped with an error. Nothing was graded; you can try again." }
        : null,
    busy: !!s?.busy,
    checkedAt,
    problem,
    issueUrl: null,
    shareUrl: shareable ? `${base}/check/${id}` : null,
  };
  return <TrackerView view={view} onCheck={poll} onClear={onClear} />;
}

/* ------------------------------------------------------------------ GitHub-issue fallback (static site) */

async function ghGet<T>(path: string): Promise<{ ok: true; data: T } | { ok: false; reset: number | null }> {
  const r = await fetch(`https://api.github.com/repos/${GH_REPO}${path}`, { headers: { Accept: "application/vnd.github+json" } });
  if (r.ok) return { ok: true, data: (await r.json()) as T };
  const reset = Number(r.headers.get("x-ratelimit-reset"));
  return { ok: false, reset: (r.status === 403 || r.status === 429) && reset ? reset * 1000 : null };
}

/** Follows the public GitHub issue with the unauthenticated API (about one request a minute). */
export function IssueTracker({ check, githubHref, onClear }: { check: TrackedCheck; githubHref: string; onClear: () => void }) {
  const [issue, setIssue] = useState<GhIssue | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [pausedUntil, setPausedUntil] = useState<number | null>(null);
  const issueNo = useRef<number | undefined>(check.issue);
  const busy = useRef(false);

  const raw = phaseOf(issue);
  // On this route the bot's "queued" label means the data run has been started.
  const phase: TrackPhase = raw === "queued" ? "running" : raw;
  const final = FINAL.includes(phase) && result !== null;

  const poll = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      let found: GhIssue | null = null;
      if (issueNo.current) {
        const r = await ghGet<GhIssue>(`/issues/${issueNo.current}`);
        if (!r.ok) {
          setPausedUntil(r.reset);
          setProblem(r.reset ? null : "Could not reach GitHub.");
          return;
        }
        found = r.data;
      } else {
        const r = await ghGet<GhIssue[]>(`/issues?labels=check-channel&state=all&sort=created&direction=desc&per_page=30`);
        if (!r.ok) {
          setPausedUntil(r.reset);
          setProblem(r.reset ? null : "Could not reach GitHub.");
          return;
        }
        found = findIssue(r.data, check.user, check.startedAt);
        if (found) {
          issueNo.current = found.number;
          saveTracked({ ...check, issue: found.number });
        }
      }
      if (found && FINAL.includes(phaseOf(found) as TrackPhase)) {
        const c = await ghGet<GhComment[]>(`/issues/${found.number}/comments?per_page=100`);
        if (c.ok) setResult(parseResult(c.data));
      }
      setIssue(found);
      setPausedUntil(null);
      setProblem(null);
    } catch {
      setProblem("Could not reach GitHub.");
    } finally {
      busy.current = false;
      setCheckedAt(Date.now());
    }
  }, [check]);

  useEffect(() => {
    if (final) return;
    const looking = phase === "waiting" && (checkedAt ?? check.startedAt) - check.startedAt < 15 * 60_000;
    const wait = pausedUntil ? Math.max(pausedUntil - (checkedAt ?? 0), 5_000) : checkedAt === null ? 0 : looking ? 20_000 : 60_000;
    const t = setTimeout(poll, wait);
    const onVis = () => document.visibilityState === "visible" && poll();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [poll, final, phase, checkedAt, pausedUntil, check.startedAt]);

  const view: View = {
    user: check.user,
    phase,
    from: issue ? Date.parse(issue.created_at) : check.startedAt,
    to: final && issue?.closed_at ? Date.parse(issue.closed_at) : null,
    result,
    busy: false,
    checkedAt,
    problem: pausedUntil ? "GitHub paused checks for a few minutes" : problem,
    issueUrl: issue?.html_url ?? null,
    shareUrl: null,
  };
  return <TrackerView view={view} onCheck={poll} onClear={onClear} githubHref={githubHref} />;
}

/* ------------------------------------------------------------------ the card */

const STEPS = [
  { t: "Request received", d: "Shillboard has the link and checks that it is a public channel." },
  { t: "In line", d: "Waiting for its turn. Data refreshes run one at a time." },
  { t: "Reading and pricing", d: "Posts from the last 45 days, each token priced with CoinGecko at 1h, 24h and 7 days." },
  { t: "Grade ready", d: "Saved to the leaderboard data and shown here." },
];

const STAGE: Record<TrackPhase, number> = { waiting: 0, starting: 0, received: 0, queued: 1, running: 2, publishing: 3, done: 4, rejected: 1, later: 1, failed: 1 };

function TrackerView({ view, onCheck, onClear, githubHref }: { view: View; onCheck: () => void; onClear?: () => void; githubHref?: string }) {
  const reduce = useReducedMotion();
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  const { phase, result } = view;
  const final = FINAL.includes(phase) && (phase !== "done" || result !== null);

  useEffect(() => {
    if (final) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [final]);

  const elapsed = Math.max(0, (view.to ?? now) - view.from);
  const pending = !final && phase !== "waiting" && phase !== "starting";
  const slow = pending && elapsed > EXPECTED_MS;
  const frac = final ? 1 : Math.min(elapsed / (slow ? SLOW_MS : EXPECTED_MS), 1);
  const bad = phase === "rejected" || phase === "later" || phase === "failed";
  const tone = phase === "done" ? "var(--color-pos)" : bad ? "var(--color-warn)" : "var(--color-fg)";
  const stage = STAGE[phase];

  const pill: Record<TrackPhase, string> = {
    waiting: "Waiting for GitHub",
    starting: "Starting",
    received: "Received",
    queued: view.busy ? "Waiting for a refresh" : "In line",
    running: slow ? "Taking longer" : "In progress",
    publishing: "Saving",
    done: "Done",
    rejected: "Not accepted",
    later: "Try again tomorrow",
    failed: "Stopped",
  };

  const steps = STEPS.map((s, i) => {
    if (i === 0 && phase === "waiting") return { t: "Request sent", d: "Sign in on GitHub and press Create." };
    if (i === 0 && view.issueUrl) return { t: "Request sent", d: "Opened on GitHub." };
    if (i === 1 && phase === "queued" && view.busy) return { ...s, d: "A scheduled refresh of every channel is running first. Yours starts right after it." };
    if (i === 2 && view.user) return { ...s, d: `Posts from t.me/s/${view.user}, each token priced with CoinGecko at 1h, 24h and 7 days.` };
    return s;
  });

  const since = view.checkedAt ? Math.max(0, Math.round((now - view.checkedAt) / 1000)) : null;

  const copy = async () => {
    if (!view.shareUrl) return;
    try {
      await navigator.clipboard.writeText(new URL(view.shareUrl, location.origin).toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
      className="overflow-hidden rounded-xl border border-border bg-surface-1"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="label text-fg-3">Request</span>
          <span className="truncate text-[15px] font-semibold text-fg">{view.user ? `@${view.user}` : "…"}</span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap"
            style={{ borderColor: `color-mix(in srgb, ${tone} 35%, transparent)`, color: tone }}
          >
            {!final && (
              <span className="relative flex size-1.5">
                {!reduce && <span className="absolute inline-flex size-full animate-ping rounded-full opacity-60" style={{ background: tone }} />}
                <span className="relative inline-flex size-1.5 rounded-full" style={{ background: tone }} />
              </span>
            )}
            {pill[phase]}
          </span>
        </div>
        <div className="flex items-center gap-4 text-[13px]">
          {view.shareUrl && (
            <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 text-fg-2 hover:text-fg">
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path d="M6.5 9.5 9.5 6.5M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1" strokeLinecap="round" />
              </svg>
              {copied ? "Link copied" : "Copy status link"}
            </button>
          )}
          {view.issueUrl && (
            <a href={view.issueUrl} target="_blank" rel="noopener noreferrer" className="text-fg-2 hover:text-fg">
              GitHub issue ↗
            </a>
          )}
          {onClear && (
            <button type="button" onClick={onClear} className="text-fg-3 hover:text-fg">
              {final ? "Check another" : "Stop tracking"}
            </button>
          )}
        </div>
      </header>

      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[208px_minmax(0,1fr)] md:gap-8">
        <div className="flex flex-col items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            {phase === "done" && result?.kind === "graded" ? (
              <motion.div key="grade" initial={reduce ? false : { scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
                <GradeBadge grade={result.grade} score={result.score} size="xl" stamp />
                <div className="num mt-3 text-[13px] text-fg-2">
                  {result.score.toFixed(1)} / 100 · {result.calls} calls
                </div>
                <div className="num mt-1 text-[12px] text-fg-3">graded in {clock(elapsed)}</div>
              </motion.div>
            ) : (
              <motion.div key="timer" exit={reduce ? undefined : { opacity: 0 }} className="relative size-[176px]">
                <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
                  <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-border)" strokeWidth="3" />
                  {Array.from({ length: 15 }, (_, i) => (
                    <line
                      key={i}
                      x1="50"
                      y1="1.5"
                      x2="50"
                      y2={i % 5 === 0 ? 5 : 3.5}
                      stroke="var(--color-fg-3)"
                      strokeOpacity={i % 5 === 0 ? 0.7 : 0.35}
                      strokeWidth="0.8"
                      transform={`rotate(${i * 24} 50 50)`}
                    />
                  ))}
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={slow ? "var(--color-warn)" : tone}
                    strokeWidth="3"
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray="100 100"
                    initial={false}
                    animate={{ strokeDashoffset: 100 - frac * 100 }}
                    transition={{ duration: reduce ? 0 : 0.8, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <div className="num text-[34px] leading-none font-semibold tracking-tight text-fg">{clock(elapsed)}</div>
                  <div className="mt-2 px-6 text-[12px] leading-tight text-fg-3">
                    {phase === "waiting"
                      ? "since you opened GitHub"
                      : phase === "starting"
                        ? "starting the check"
                        : final
                          ? "from request to result"
                          : slow
                            ? "can take up to an hour"
                            : "usually about 15 min"}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex min-w-0 flex-col">
          <ol className="relative grid gap-0">
            {steps.map((s, i) => {
              const done = i < stage;
              const active = i === stage && !final;
              const stop = bad && i === stage;
              return (
                <li key={s.t} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {i < steps.length - 1 && (
                    <span aria-hidden className="absolute top-6 left-[11px] h-[calc(100%-20px)] w-px" style={{ background: done ? "var(--color-fg-3)" : "var(--color-border)" }} />
                  )}
                  <span
                    className="relative z-10 mt-0.5 grid size-[23px] shrink-0 place-items-center rounded-full border text-[11px]"
                    style={{
                      borderColor: done ? (i === 3 ? "var(--color-pos)" : "var(--color-fg-2)") : stop ? "var(--color-warn)" : active ? "var(--color-fg)" : "var(--color-border-strong)",
                      background: done ? (i === 3 ? "var(--color-pos)" : "var(--color-fg)") : "var(--color-bg)",
                      color: done ? "var(--color-bg)" : stop ? "var(--color-warn)" : "var(--color-fg-3)",
                    }}
                  >
                    {done ? (
                      <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
                        <path d="M2.5 6.2 5 8.6l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : stop ? (
                      "!"
                    ) : active ? (
                      <span className={`size-2 rounded-full bg-fg ${reduce ? "" : "animate-pulse"}`} />
                    ) : (
                      <span className="num">{i + 1}</span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-[15px] font-semibold ${done || active || stop ? "text-fg" : "text-fg-3"}`}>{s.t}</span>
                    <span className={`mt-0.5 block text-[13px] leading-relaxed ${done || active ? "text-fg-2" : "text-fg-3"}`}>{s.d}</span>
                  </span>
                </li>
              );
            })}
          </ol>

          {final && result && <Outcome user={view.user} result={result} />}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border bg-bg/40 px-5 py-3 text-[13px]">
        <span className="min-w-0 flex-1 basis-[320px] text-fg-2">
          {phase === "waiting" ? (
            <>
              Waiting for the request on GitHub.{" "}
              {githubHref && (
                <a href={githubHref} target="_blank" rel="noopener noreferrer" className="text-fg underline underline-offset-4">
                  Open the form again ↗
                </a>
              )}
            </>
          ) : final ? (
            phase === "done" ? "Its page on Shillboard goes live a minute or two after the check finishes." : "Nothing was changed on Shillboard."
          ) : elapsed > SLOW_MS ? (
            "Over an hour, which is unusual. Leave this open or come back later; the check keeps going."
          ) : slow ? (
            "Taking longer than usual, often because a full refresh ran first. You can close this page and come back."
          ) : (
            "You can close this page. Come back to Check a channel, or keep the status link, and the timer picks up where it was."
          )}
        </span>
        {!final && (
          <span className="flex shrink-0 items-center gap-3 text-fg-3">
            <span className="num">{view.problem ?? (since === null ? "Checking…" : `Updated ${since}s ago`)}</span>
            <button
              type="button"
              onClick={onCheck}
              disabled={since !== null && since < 5}
              className="rounded-md border border-border-strong px-2.5 py-1 text-fg-2 transition-colors hover:text-fg disabled:opacity-40"
            >
              Refresh
            </button>
          </span>
        )}
      </footer>
    </motion.section>
  );
}

function Outcome({ user, result }: { user: string | null; result: CheckResult }) {
  if (result.kind === "graded") {
    const cells = [
      ["Day after", result.median24h],
      ["Up at 7 days", result.up7d],
      ["Died", result.died],
    ] as const;
    return (
      <div className="mt-4 rounded-lg border border-border bg-bg p-4">
        <div className="grid grid-cols-3 gap-3">
          {cells.map(([k, v]) => (
            <div key={k}>
              <div className="label text-fg-3">{k}</div>
              <div
                className="num mt-1 text-[18px] font-semibold"
                style={{ color: k === "Day after" && v ? (v.startsWith("-") ? "var(--color-neg)" : "var(--color-pos)") : "var(--color-fg)" }}
              >
                {v ?? "n/a"}
              </div>
            </div>
          ))}
        </div>
        {user && (
          <Link href={`/caller/${user.toLowerCase()}`} className="mt-4 inline-flex h-10 items-center rounded-md bg-fg px-4 text-[14px] font-semibold text-bg hover:opacity-90">
            Open the full report →
          </Link>
        )}
        <p className="mt-3 text-[12px] text-fg-3">Past performance, not financial advice.</p>
      </div>
    );
  }
  const text =
    result.kind === "ungraded"
      ? result.reason === "young"
        ? `Read: ${result.calls} calls priced, but none is 7 days old yet, so there is no grade. Its page lists the calls now, and the grade comes once they have a 7-day result.`
        : `Read, but ${result.calls ?? "too few"} scored calls in 30 days is not enough for a grade yet. Its page lists the calls, and it gets a grade at ${MIN_CALLS_FOR_GRADE}.`
      : result.kind === "unreadable"
        ? "This channel has its public web preview switched off, so its posts cannot be read. Nothing was graded."
        : result.text;
  return (
    <div className="mt-4 rounded-lg border border-border bg-bg p-4">
      <p className="text-[14px] leading-relaxed text-fg-2">{text}</p>
      {result.kind === "ungraded" && user && (
        <Link href={`/caller/${user.toLowerCase()}`} className="mt-3 inline-block text-[14px] text-fg underline underline-offset-4">
          Open its page →
        </Link>
      )}
    </div>
  );
}
