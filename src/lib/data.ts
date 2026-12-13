import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cleanName } from "./format";
import type { CallFile, CallerFile, Leaderboard, Meta, PublicCall, Snapshot } from "./public-types";

/** The website reads the JSON the pipeline commits to data/public/. */
const DIR = process.env.SHILLBOARD_PUBLIC_DIR
  ? path.resolve(process.env.SHILLBOARD_PUBLIC_DIR)
  : path.join(process.cwd(), "data", "public");

function read<T>(rel: string): T | null {
  try {
    return JSON.parse(cleanName(fs.readFileSync(path.join(DIR, rel), "utf8"))) as T;
  } catch {
    return null;
  }
}

const EMPTY_META: Meta = {
  generatedAt: new Date(0).toISOString(),
  generatedAtTs: 0,
  methodologyVersion: "1.0.0",
  dataPlan: "none",
  channels: 0,
  calls: 0,
  scoredCalls: 0,
  deadCalls: 0,
  noDataCalls: 0,
  pendingCalls: 0,
  tokens: 0,
  backfillDays: 45,
  maxCallsPerChannel: 150,
  medianR24hAll: null,
  pctDeadAll: null,
};

export const getMeta = () => read<Meta>("meta.json") ?? EMPTY_META;
export const getLeaderboard = () => read<Leaderboard>("leaderboard.json") ?? { generatedAt: EMPTY_META.generatedAt, rows: [] };
export const getCaller = (channel: string) =>
  /^[a-z0-9_]+$/.test(channel) ? read<CallerFile>(`callers/${channel}.json`) : null;
export const getCall = (slug: string) => (/^[A-Za-z0-9_-]+$/.test(slug) ? read<CallFile>(`calls/${slug}.json`) : null);
export const getSnapshot = () => read<Snapshot>("snapshot.json");
export const getSnapshotHistory = () => read<Snapshot[]>("snapshots.json") ?? [];

export function listCallSlugs(): string[] {
  try {
    return fs.readdirSync(path.join(DIR, "calls")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
  } catch {
    return [];
  }
}

export function readDoc(name: string): string {
  try {
    return fs.readFileSync(path.join(process.cwd(), "docs", name), "utf8");
  } catch {
    return "";
  }
}

export interface AuditRow {
  slug: string;
  channel: string;
  symbol: string | null;
  pool: string;
  p0Ts: number;
  ours: { p0: number; r24h: number };
  theirs?: { p0: number | null; r24h: number | null };
  p0DiffPct?: number | null;
  r24hDiffPp?: number | null;
  result: "match" | "mismatch" | "no_candle" | "error";
  geckoterminal: string;
}
export interface Audit {
  ranAt: string;
  seed: number;
  source: string;
  tolerance: { p0Pct: number; r24hPp: number };
  sampled: number;
  matches: number;
  rows: AuditRow[];
}
export const getAudit = () => read<Audit>("audit.json");

export interface Signer {
  cluster: string;
  address: string;
  balanceSol: number;
  checkedAt: string;
  note?: string;
}
export const getSigner = () => read<Signer>("signer.json");

export interface RecentCall extends PublicCall {
  callerTitle: string;
}
/** Newest scored calls across every tracked channel (for the landing ticker). */
export function getRecentCalls(n = 24): RecentCall[] {
  const lb = getLeaderboard();
  const all: RecentCall[] = [];
  for (const r of lb.rows) {
    const f = getCaller(r.channel);
    for (const c of f?.calls ?? []) if (c.status === "scored" && c.r24h != null) all.push({ ...c, callerTitle: r.title });
  }
  return all.sort((a, b) => b.ts - a.ts).slice(0, n);
}
