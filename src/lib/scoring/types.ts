/** A message read from a public Telegram channel preview (t.me/s/<channel>). */
export interface ChannelMessage {
  channel: string; // channel username, lower case
  messageId: number;
  /** UTC unix seconds */
  ts: number;
  text: string;
  /** Public permalink, e.g. https://t.me/<channel>/<id> */
  url: string;
  /** Post signature (channels that sign posts), if shown in the preview. */
  author?: string;
  /** Name shown in "Forwarded from", if the post was forwarded. */
  forwardedFrom?: string;
}

/** [timestamp (candle start, UTC s), open, high, low, close, volume USD] */
export type Candle = [number, number, number, number, number, number];

export interface Call {
  id: string; // `${channel}:${messageId}:${mint}`
  channel: string;
  messageId: number;
  ts: number;
  mint: string;
  url: string;
  excerpt: string;
}

export type CallStatus = "scored" | "no_data" | "pending" | "no_pool";

export interface CallResult {
  callId: string;
  status: CallStatus;
  pool?: string;
  /** Entry price: close of the first 1m candle starting at/after the message. */
  p0?: number;
  p0Ts?: number;
  /** Percent returns; null when the horizon has not been reached yet or has no data. */
  r1h: number | null;
  r24h: number | null;
  r7d: number | null;
  /** Highest return within 7 days (labelled "peak, not achievable"). */
  peak7d: number | null;
  /** DEAD within 7 days; null while the 7-day window is still open. */
  dead: boolean | null;
  deadReason?: "liquidity" | "volume" | "both";
  liquidityUsd?: number;
  /** Raw-data provenance for audit. */
  source: { endpoint: string; params: Record<string, string | number>; fetchedAt: string }[];
}

export type Grade = "A" | "B" | "C" | "D" | "F";

export interface CallerStats {
  channel: string;
  windowStart: number;
  windowEnd: number;
  totalCalls: number;
  scoredCalls: number;
  noDataCalls: number;
  medianR24h: number | null;
  medianR1h: number | null;
  pctPositive7d: number | null; // 0..100 over calls with r7d
  pctDead: number | null; // 0..100 over calls with dead !== null
  medianPercentile: number | null;
  score: number | null;
  grade: Grade | null; // null = "Not enough calls"
  eligible: boolean;
}
