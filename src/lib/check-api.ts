import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { GH_REPO, REQUEST_ID_RE, USERNAME_RE, normalizeChannel, type ApiRow, type ApiStatus } from "@/lib/check-status";

/**
 * Server side of "Check a channel" on the site (runs as a Vercel function, never in the browser).
 * It holds a fine-grained GitHub token that can only touch this repository, starts the
 * check-request workflow, and reads the workflow runs back to report progress. There is no
 * database: the request id lives in the run's name, and the result lives in the published data.
 */

const REPO = process.env.SHILLBOARD_REPO || GH_REPO;
const API = `https://api.github.com/repos/${REPO}`;
export const PER_VISITOR_PER_DAY = 3;
export const NEW_CHANNELS_PER_DAY = 20;

type Run = { id: number; display_title: string; status: string; conclusion: string | null; created_at: string; updated_at: string; run_started_at?: string };
type Job = { status: string; steps?: { name: string; status: string; conclusion: string | null; started_at: string | null }[] };

export class GhError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function token(): string {
  const t = process.env.SHILLBOARD_GITHUB_TOKEN;
  if (!t) throw new GhError(503, "not configured");
  return t;
}

export type Fetcher = typeof fetch;

async function gh<T>(f: Fetcher, path: string, init?: RequestInit & { raw?: boolean }): Promise<T> {
  const r = await f(`${API}${path}`, {
    ...init,
    headers: {
      Accept: init?.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
      Authorization: `Bearer ${token()}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "shillboard-check",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
    cache: "no-store",
  });
  if (!r.ok) throw new GhError(r.status === 401 || r.status === 403 ? 503 : 502, `github ${r.status}`);
  if (r.status === 204) return undefined as T;
  return (await r.json()) as T;
}

/** "Check @name · id · v:hash", written by the workflow's run-name. */
const TITLE_RE = /^Check @([A-Za-z][A-Za-z0-9_]{4,31}) · ([a-z0-9]{10}) · v:([a-f0-9]{10})$/;
export function parseTitle(t: string) {
  const m = t.match(TITLE_RE);
  return m ? { channel: m[1], id: m[2], visitor: m[3] } : null;
}

/** A keyed hash of the visitor's IP: it counts requests per visitor without storing the IP. */
export function visitorHash(ip: string): string {
  return createHmac("sha256", token()).update(`visitor:${ip}`).digest("hex").slice(0, 10);
}

export function newId(): string {
  const a = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from(randomBytes(10), (b) => a[b % 36]).join("");
}

async function recentRuns(f: Fetcher, hours: number): Promise<Run[]> {
  const since = new Date(Date.now() - hours * 3600e3).toISOString();
  const r = await gh<{ workflow_runs: Run[] }>(f, `/actions/workflows/check-request.yml/runs?per_page=100&created=${encodeURIComponent(">=" + since)}`);
  return r.workflow_runs;
}

let boardCache: { at: number; rows: Map<string, ApiRow> } | null = null;

/** The leaderboard as it is on main right now (cached for 15 s per function instance). */
export async function board(f: Fetcher): Promise<Map<string, ApiRow>> {
  if (boardCache && Date.now() - boardCache.at < 15_000) return boardCache.rows;
  type Raw = {
    channel: string;
    title: string;
    totalTracked: number;
    previewDisabled?: boolean;
    stats30: { grade: ApiRow["grade"]; score: number | null; scoredCalls: number; medianR24h: number | null; pctPositive7d: number | null; pctDead: number | null };
  };
  const lb = await gh<{ rows: Raw[] }>(f, `/contents/data/public/leaderboard.json?ref=main`, { raw: true });
  const rows = new Map<string, ApiRow>();
  for (const r of lb.rows) {
    rows.set(r.channel.toLowerCase(), {
      title: r.title,
      grade: r.stats30.grade,
      score: r.stats30.score,
      scoredCalls: r.stats30.scoredCalls,
      totalTracked: r.totalTracked,
      medianR24h: r.stats30.medianR24h,
      pctPositive7d: r.stats30.pctPositive7d,
      pctDead: r.stats30.pctDead,
      previewDisabled: !!r.previewDisabled,
    });
  }
  boardCache = { at: Date.now(), rows };
  return rows;
}

const lastPost = new Map<string, number>();

export type StartResult =
  | { ok: true; id: string; channel: string; existing: boolean }
  | { ok: false; status: number; error: string; channel?: string; already?: boolean };

/** Validates, applies the limits, and starts the check-request workflow. */
export async function startCheck(f: Fetcher, input: string, ip: string): Promise<StartResult> {
  const { user, error } = normalizeChannel(input);
  if (!user) return { ok: false, status: 400, error: error ?? "Paste a public t.me link or an @username." };
  const key = user.toLowerCase();

  // A burst limit per function instance; the daily limits below are the durable ones.
  const last = lastPost.get(ip) ?? 0;
  if (Date.now() - last < 15_000) return { ok: false, status: 429, error: "One request at a time. Try again in a few seconds." };
  lastPost.set(ip, Date.now());

  const rows = await board(f);
  if (rows.has(key)) return { ok: false, status: 409, error: "Already on Shillboard.", channel: key, already: true };

  const runs = (await recentRuns(f, 24)).map((r) => ({ r, t: parseTitle(r.display_title) })).filter((x) => x.t);
  const same = runs.find((x) => x.t!.channel.toLowerCase() === key && !(x.r.status === "completed" && x.r.conclusion !== "success"));
  if (same) return { ok: true, id: same.t!.id, channel: same.t!.channel, existing: true };

  const visitor = visitorHash(ip);
  if (runs.filter((x) => x.t!.visitor === visitor).length >= PER_VISITOR_PER_DAY)
    return { ok: false, status: 429, error: `Each visitor can ask for ${PER_VISITOR_PER_DAY} channels a day. Please try again tomorrow.` };
  if (runs.length >= NEW_CHANNELS_PER_DAY) return { ok: false, status: 429, error: "Shillboard has reached today's limit of new channels. Please try again tomorrow." };

  const id = newId();
  await gh(f, `/actions/workflows/check-request.yml/dispatches`, {
    method: "POST",
    body: JSON.stringify({ ref: "main", inputs: { channel: user, request_id: id, visitor } }),
  });
  return { ok: true, id, channel: user, existing: false };
}

/** Where a request stands, read from the workflow runs and the published leaderboard. */
export async function checkStatus(f: Fetcher, id: string): Promise<ApiStatus | null> {
  if (!REQUEST_ID_RE.test(id)) return null;
  const base: ApiStatus = { id, channel: null, phase: "unknown", startedAt: null, finishedAt: null, busy: false, row: null };
  const run = (await recentRuns(f, 72)).find((r) => parseTitle(r.display_title)?.id === id);
  if (!run) return base;
  const channel = parseTitle(run.display_title)!.channel;
  const s: ApiStatus = { ...base, channel, startedAt: run.created_at };

  if (run.status !== "completed") return { ...s, phase: "received" };
  if (run.conclusion !== "success") return { ...s, phase: "failed", finishedAt: run.updated_at };

  const row = (await board(f)).get(channel.toLowerCase());
  if (row) {
    // Finished when the data commit that added the row landed: the last pipeline run after the request.
    const pr = await gh<{ workflow_runs: Run[] }>(f, `/actions/workflows/pipeline.yml/runs?per_page=10&created=${encodeURIComponent(">=" + run.created_at)}`);
    const doneRun = pr.workflow_runs.filter((r) => r.status === "completed" && r.conclusion === "success").sort((a, b) => Date.parse(a.updated_at) - Date.parse(b.updated_at))[0];
    return { ...s, phase: "done", finishedAt: doneRun?.updated_at ?? run.updated_at, row };
  }

  // Not on the board yet: find the data refresh that will read it.
  const pr = await gh<{ workflow_runs: Run[] }>(f, `/actions/workflows/pipeline.yml/runs?per_page=20`);
  const runs = pr.workflow_runs;
  const after = runs
    .filter((r) => Date.parse(r.created_at) >= Date.parse(run.created_at) - 5_000 && r.conclusion !== "cancelled")
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const busy = runs.some((r) => r.status === "in_progress" && Date.parse(r.created_at) < Date.parse(run.created_at));
  const active = after.find((r) => r.status !== "completed");
  if (active && active.status === "in_progress") {
    const jobs = await gh<{ jobs: Job[] }>(f, `/actions/runs/${active.id}/jobs`);
    const steps = jobs.jobs[0]?.steps ?? [];
    const pipe = steps.find((x) => x.name === "Run pipeline");
    const pastPipe = pipe?.status === "completed";
    return { ...s, phase: pastPipe ? "publishing" : "running", busy };
  }
  if (!active && after.some((r) => r.status === "completed" && r.conclusion === "failure")) return { ...s, phase: "failed", finishedAt: after.at(-1)!.updated_at };
  // Queued behind a refresh that is already running, or the data commit is landing.
  if (!active && after.some((r) => r.conclusion === "success")) return { ...s, phase: "publishing", busy };
  return { ...s, phase: "queued", busy };
}

/** Clears the per-instance caches (tests only). */
export function resetCaches() {
  boardCache = null;
  lastPost.clear();
}

export function clientIp(h: Headers): string {
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}

export { USERNAME_RE };
