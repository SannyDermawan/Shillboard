/** JSON files the pipeline writes to data/public/ and the website reads. */
import type { CallStatus, CallerStats } from "./scoring/types";

/** Buy and sell flow in the pool around the post (CoinGecko trades by time range, Analyst plan). */
export interface CallFlow {
  windowMin: number;
  preBuyUsd: number;
  preSellUsd: number;
  postBuyUsd: number;
  postSellUsd: number;
  /** Distinct wallets that bought in each window. */
  preBuyers: number;
  postBuyers: number;
  trades: number;
  /** True when the window had more trades than we page through. */
  truncated: boolean;
}

/** Holder counts around the call (CoinGecko holders chart, Analyst plan). */
export interface CallHolders {
  atCall: number | null;
  after7d: number | null;
  growth7dPct: number | null;
  latest: number;
  latestTs: number;
}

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
  /** Telegram post signature, when the channel signs its posts. */
  author?: string | null;
  flow?: CallFlow | null;
  holders?: CallHolders | null;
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
  /** "community" channels were suggested through the Check a channel form and are not ranked. */
  group?: "curated" | "community";
  /** On-chain context over the last 30 days (null when not available). */
  insights?: {
    /** Median USD bought in the pool in the 30 minutes after a post. */
    medianPostBuyUsd: number | null;
    /** Median of (bought after) / (bought before) the post. */
    medianBuyLift: number | null;
    /** Median change in holder count 7 days after the call, in %. */
    medianHolderGrowth7d: number | null;
    flowCalls: number;
    holderCalls: number;
  };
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
