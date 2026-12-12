/** JSON files the pipeline writes to data/public/ and the website reads. */
import type { CallStatus, CallerStats } from "./scoring/types";

export interface PublicCall {
  id: string;
  slug: string; // safe id used in URLs
  channel: string; // lower-case username
  messageId: number;
  ts: number;
  url: string;
  excerpt: string;
  mint: string;
  symbol: string | null;
  name: string | null;
  image: string | null;
  status: CallStatus;
  pool: string | null;
  p0: number | null;
  p0Ts: number | null;
  r1h: number | null;
  r24h: number | null;
  r7d: number | null;
  peak7d: number | null;
  dead: boolean | null;
  deadReason: "liquidity" | "volume" | "both" | null;
  liquidityUsd: number | null;
  liquidityKind: "at_call" | "at_window_close" | "current" | null;
  /** Estimated value of $100 after 24h, fees and price impact included (live calls only). */
  follow100: number | null;
}

export interface RecentStats {
  calls: number;
  scored: number;
  medianR24h: number | null;
  hitRate24h: number | null; // % of calls with r24h > 0
}

export interface CallerRow {
  rank: number | null;
  channel: string; // lower-case username (URL slug)
  username: string;
  title: string;
  subscribers: number | null;
  region: string;
  language: string;
  stats30: CallerStats;
  stats7: RecentStats;
  /** Last 20 scored 24h returns, oldest first. */
  spark: number[];
  best: { callSlug: string; symbol: string | null; peak7d: number } | null;
  worst: { callSlug: string; symbol: string | null; r7d: number } | null;
  lastCallTs: number | null;
  /** All calls in the backfill window. */
  totalTracked: number;
  previewDisabled: boolean;
}

export interface Meta {
  generatedAt: string;
  generatedAtTs: number;
  methodologyVersion: string;
  dataPlan: "pro" | "demo" | "none";
  channels: number;
  calls: number;
  scoredCalls: number;
  deadCalls: number;
  noDataCalls: number;
  pendingCalls: number;
  tokens: number;
  backfillDays: number;
  maxCallsPerChannel: number;
  /** Median 24h return over every scored call (all channels). */
  medianR24hAll: number | null;
  pctDeadAll: number | null;
}

export interface Leaderboard {
  generatedAt: string;
  rows: CallerRow[];
}

export interface CallerFile {
  row: CallerRow;
  calls: PublicCall[];
}

export interface CallFile {
  call: PublicCall;
  callerTitle: string;
  /** Hourly candles [ts, open, high, low, close, volumeUsd] across the 7-day window. */
  hour: [number, number, number, number, number, number][];
  /** 1-minute closes [ts, close] around the entry. */
  minute: [number, number][];
  source: { endpoint: string; fetchedAt: string }[];
  /** Other channels that called the same token within 7 days (by slug). */
  alsoCalledBy: { channel: string; ts: number; callSlug: string }[];
}

export interface Snapshot {
  generatedAt: string;
  methodologyVersion: string;
  root: string;
  leaves: { channel: string; leaf: string; hash: string }[];
  /** Filled by scripts/publish-snapshot.ts once the root is written to Solana devnet. */
  memo: { cluster: "devnet"; signature: string; slot: number | null; publishedAt: string; signer: string } | null;
}
