/**
 * Turns the public GitHub issue behind a "Check a channel" request into a status the page can show.
 * Pure functions, so they are shared by the tracker and its tests. Everything read from GitHub is
 * treated as plain text: nothing here is rendered as HTML.
 */
import { MIN_CALLS_FOR_GRADE } from "@/lib/scoring/constants";

export const GH_REPO = "SannyDermawan/Shillboard";
/** A run for one new channel takes about 15 minutes (our test request took 15 to 19). */
export const EXPECTED_MS = 15 * 60_000;
/** A refresh that was already running can push a request to about an hour. */
export const SLOW_MS = 60 * 60_000;

export type GhIssue = {
  number: number;
  title: string;
  body: string | null;
  state: "open" | "closed";
  created_at: string;
  closed_at: string | null;
  html_url: string;
  labels: { name: string }[];
  pull_request?: unknown;
};

export type GhComment = { body: string | null; user: { type: string } | null; created_at: string };

export type CheckPhase = "waiting" | "received" | "queued" | "done" | "rejected" | "later";

/** Stages the tracker draws, shared by the GitHub-issue route and the on-site route. */
export type TrackPhase = "waiting" | "starting" | "received" | "queued" | "running" | "publishing" | "done" | "rejected" | "later" | "failed";

export const USERNAME_RE = /^[A-Za-z][A-Za-z0-9_]{4,31}$/;
export const REQUEST_ID_RE = /^[a-z0-9]{10}$/;
const RESERVED = new Set(["joinchat", "addstickers", "addemoji", "share", "proxy", "socks", "iv", "login", "setlanguage", "telegram", "telegrampassport"]);

/** Same rules as scripts/check-channel.cjs, so people see a problem before anything is sent. */
export function normalizeChannel(v: string): { user: string | null; error: string | null } {
  let s = v.trim();
  if (!s) return { user: null, error: null };
  if (s.length > 120) return { user: null, error: "That does not look like a Telegram link." };
  s = s.replace(/^https?:\/\//i, "").replace(/^www\./i, "");
  if (/^[a-z0-9.-]+\.[a-z]{2,}\//i.test(s) && !/^(t\.me|telegram\.me|telegram\.dog)\//i.test(s)) return { user: null, error: "Only t.me links work." };
  s = s.replace(/^(t\.me|telegram\.me|telegram\.dog)\//i, "").replace(/^s\//i, "");
  if (s.startsWith("+") || /^joinchat\//i.test(s)) return { user: null, error: "Invite links are private chats. Use the channel's public @username." };
  s = s.replace(/^@/, "").replace(/[/?#].*$/, "");
  if (!USERNAME_RE.test(s)) return { user: null, error: "Public usernames have 5 to 32 letters, digits or underscores and start with a letter." };
  if (RESERVED.has(s.toLowerCase()) || /bot$/i.test(s)) return { user: null, error: "That is a Telegram feature or a bot, not a channel." };
  return { user: s, error: null };
}

/** What GET /api/check/{id} returns. */
export type ApiRow = {
  title: string;
  grade: "A" | "B" | "C" | "D" | "F" | null;
  score: number | null;
  scoredCalls: number;
  totalTracked: number;
  medianR24h: number | null;
  pctPositive7d: number | null;
  pctDead: number | null;
  previewDisabled: boolean;
};
export type ApiStatus = {
  id: string;
  channel: string | null;
  phase: "unknown" | "received" | "queued" | "running" | "publishing" | "done" | "failed";
  startedAt: string | null;
  finishedAt: string | null;
  /** A scheduled refresh is running ahead of this request. */
  busy: boolean;
  row: ApiRow | null;
};

const pct = (x: number | null, sign = false) => (x === null ? null : `${sign && x > 0 ? "+" : ""}${sign ? x.toFixed(1) : Math.round(x)}%`);

/** The tracker's result from a leaderboard row. */
export function resultFromRow(row: ApiRow): CheckResult {
  if (row.previewDisabled) return { kind: "unreadable" };
  if (row.grade && row.score !== null)
    return { kind: "graded", grade: row.grade, score: row.score, calls: row.scoredCalls, median24h: pct(row.medianR24h, true), up7d: pct(row.pctPositive7d), died: pct(row.pctDead) };
  // Enough calls but no 7-day result yet: the channel posts so often that every call read is under a week old.
  if (row.scoredCalls >= MIN_CALLS_FOR_GRADE && (row.pctPositive7d === null || row.pctDead === null))
    return { kind: "ungraded", calls: row.scoredCalls, reason: "young" };
  return { kind: "ungraded", calls: row.scoredCalls };
}

export type CheckResult =
  | { kind: "graded"; grade: "A" | "B" | "C" | "D" | "F"; score: number; calls: number; median24h: string | null; up7d: string | null; died: string | null }
  | { kind: "ungraded"; calls: number | null; reason?: "young" }
  | { kind: "unreadable" }
  | { kind: "note"; text: string };

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The newest request for this channel opened at or after `since` (a little slack for clock skew). */
export function findIssue(issues: GhIssue[], user: string, since: number): GhIssue | null {
  const u = esc(user);
  const title = new RegExp(`@${u}(?![A-Za-z0-9_])`, "i");
  const body = new RegExp(`(?:t\\.me|telegram\\.me)/(?:s/)?${u}(?![A-Za-z0-9_])|@${u}(?![A-Za-z0-9_])`, "i");
  const hits = issues
    .filter((i) => !i.pull_request && i.labels.some((l) => l.name === "check-channel"))
    .filter((i) => Date.parse(i.created_at) >= since - 5 * 60_000)
    .filter((i) => title.test(i.title) || body.test(i.body ?? ""))
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  return hits[0] ?? null;
}

export function phaseOf(issue: GhIssue | null): CheckPhase {
  if (!issue) return "waiting";
  const l = new Set(issue.labels.map((x) => x.name));
  if (l.has("done")) return "done";
  if (l.has("rejected")) return "rejected";
  if (l.has("try-later")) return "later";
  if (l.has("queued")) return "queued";
  if (issue.state === "closed") return "done";
  return "received";
}

/** Reads the bot's last reply on a finished request. */
export function parseResult(comments: GhComment[]): CheckResult | null {
  const bot = comments.filter((c) => c.user?.type === "Bot" && c.body).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  const last = bot[0]?.body;
  if (!last) return null;
  const g = last.match(/grade ([ABCDF])\*\*\s*\(score ([\d.]+) of 100\) from (\d+) scored calls/);
  if (g) {
    const line = (label: string) => last.match(new RegExp(`${esc(label)}:\\s*([^\\n]+)`))?.[1]?.trim() ?? null;
    return {
      kind: "graded",
      grade: g[1] as "A" | "B" | "C" | "D" | "F",
      score: Number(g[2]),
      calls: Number(g[3]),
      median24h: line("Median return 24h after a call"),
      up7d: line("Calls up after 7 days"),
      died: line("Tokens that died"),
    };
  }
  if (/not enough for a grade/.test(last)) {
    const n = last.match(/(\d+) scored in the last 30 days/);
    return { kind: "ungraded", calls: n ? Number(n[1]) : null };
  }
  if (/web preview switched off/.test(last)) return { kind: "unreadable" };
  // A short plain-text note (rejected, try later, already tracked). Links and markup are dropped.
  const text = last
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[`*_>#]/g, "")
    .split(/\n\s*\n/)[0]
    .trim()
    .slice(0, 240);
  return text ? { kind: "note", text } : null;
}

export function clock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}
