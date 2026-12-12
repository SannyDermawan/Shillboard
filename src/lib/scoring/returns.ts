import {
  DAY,
  DEAD_LIQUIDITY_USD,
  DEAD_VOLUME_USD,
  DEAD_VOLUME_WINDOW_SEC,
  HORIZONS,
  HOUR,
  MINUTE,
  P0_MAX_DELAY_SEC,
  SWAP_FEE,
} from "./constants";
import type { Call, CallResult, Candle } from "./types";

export interface MarketData {
  pool?: string;
  /** 1-minute candles covering at least [call.ts, call.ts + 1h + 10m]. */
  minute: Candle[];
  /** 1-hour candles covering at least [call.ts, call.ts + 7d]. */
  hour: Candle[];
  /**
   * Optional precise 1-minute candles ending at the 24h / 7d targets.
   * When present they are used instead of the hourly approximation.
   */
  minuteAt?: Partial<Record<"h24" | "d7", Candle[]>>;
  /** Liquidity in USD: snapshot at call time for live calls, otherwise current. */
  liquidityUsd?: number;
  source?: CallResult["source"];
}

const sortByTs = (c: Candle[]) => [...c].sort((a, b) => a[0] - b[0]);

/** First 1m candle that starts at/after `ts`, within P0_MAX_DELAY_SEC. */
export function findP0(minute: Candle[], ts: number): Candle | null {
  for (const c of sortByTs(minute)) {
    if (c[0] < ts) continue;
    return c[0] - ts <= P0_MAX_DELAY_SEC ? c : null;
  }
  return null;
}

/**
 * Price at `target`: close of the last candle that starts at or before `target`
 * and not before `notBefore`. Gaps mean no trades, so the last close carries forward.
 */
export function priceAt(candles: Candle[], target: number, notBefore: number): number | null {
  let best: Candle | null = null;
  for (const c of candles) {
    if (c[0] < notBefore || c[0] > target) continue;
    if (!best || c[0] > best[0]) best = c;
  }
  return best ? best[4] : null;
}

export const pct = (p: number, p0: number) => (100 * (p - p0)) / p0;

/** Score one call. `now` is the evaluation time (UTC unix seconds). */
export function scoreCall(call: Call, data: MarketData | null, now: number): CallResult {
  const base: CallResult = {
    callId: call.id,
    status: "pending",
    r1h: null,
    r24h: null,
    r7d: null,
    peak7d: null,
    dead: null,
    source: data?.source ?? [],
  };
  if (!data || !data.pool) return { ...base, status: "no_pool" };
  base.pool = data.pool;
  base.liquidityUsd = data.liquidityUsd;

  const p0c = findP0(data.minute, call.ts);
  if (!p0c) {
    // The P0 window is still open: wait. Otherwise there is no data for this call.
    return { ...base, status: now < call.ts + P0_MAX_DELAY_SEC ? "pending" : "no_data" };
  }
  const p0 = p0c[4];
  const p0Ts = p0c[0];
  if (!(p0 > 0)) return { ...base, status: "no_data" };

  const res: CallResult = { ...base, status: "scored", p0, p0Ts };

  // 1h from 1-minute candles (exact per methodology).
  const t1h = p0Ts + HORIZONS.h1;
  if (now >= t1h + MINUTE) {
    const p = priceAt(data.minute, t1h, p0Ts);
    res.r1h = p === null ? null : pct(p, p0);
  }

  // 24h / 7d: precise minute windows when available, else hourly candles.
  const horizon = (key: "h24" | "d7"): number | null => {
    const t = p0Ts + HORIZONS[key];
    const precise = data.minuteAt?.[key];
    if (precise && precise.length) {
      if (now < t + MINUTE) return null;
      const p = priceAt([...precise, ...data.minute], t, p0Ts);
      return p === null ? null : pct(p, p0);
    }
    if (now < t + HOUR) return null;
    const p = priceAt([...data.hour, ...data.minute], t, p0Ts);
    return p === null ? null : pct(p, p0);
  };
  res.r24h = horizon("h24");
  res.r7d = horizon("d7");

  // Peak within 7 days, from highs of candles that start at/after P0.
  const end7 = p0Ts + 7 * DAY;
  let hi = p0;
  for (const c of [...data.minute, ...data.hour]) {
    if (c[0] >= p0Ts && c[0] < Math.min(end7, now)) hi = Math.max(hi, c[2]);
  }
  res.peak7d = pct(hi, p0);

  // DEAD is only decided once the 7-day window has closed.
  if (now >= end7) {
    const volStart = end7 - DEAD_VOLUME_WINDOW_SEC;
    const vol = data.hour
      .filter((c) => c[0] >= volStart && c[0] < end7)
      .reduce((s, c) => s + (c[5] || 0), 0);
    const lowLiq = data.liquidityUsd !== undefined && data.liquidityUsd < DEAD_LIQUIDITY_USD;
    const lowVol = vol < DEAD_VOLUME_USD;
    res.dead = lowLiq || lowVol;
    if (res.dead) res.deadReason = lowLiq && lowVol ? "both" : lowLiq ? "liquidity" : "volume";
  }
  return res;
}

/**
 * FOLLOW$100 (live calls only): value of $100 bought at the call and sold after 24h,
 * after 0.25% swap fee per side and constant-product price impact estimated from
 * liquidity snapshotted at call time (quote side ~ half of pool liquidity).
 */
export function follow100(r24h: number, liquidityAtCallUsd: number, size = 100): number {
  const side = liquidityAtCallUsd / 2;
  const impact = side > 0 ? size / (side + size) : 1;
  const gross = size * (1 + r24h / 100);
  const value = gross * (1 - SWAP_FEE) ** 2 * (1 - impact) * (1 - impact);
  return Math.max(0, value);
}
