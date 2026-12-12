/**
 * Methodology constants. Any change here is a new methodology version and must
 * be recorded in docs/METHODOLOGY.md (see "Changelog").
 */
export const METHODOLOGY_VERSION = "1.0.0";

/** Seconds in common horizons. All timestamps are UTC unix seconds. */
export const MINUTE = 60;
export const HOUR = 3600;
export const DAY = 86400;

/** Return horizons that are scored for every call. */
export const HORIZONS = { h1: HOUR, h24: DAY, d7: 7 * DAY } as const;
export type HorizonKey = keyof typeof HORIZONS;

/** P0 must come from a 1-minute candle that starts within this window after the message. */
export const P0_MAX_DELAY_SEC = 10 * MINUTE;

/** A later mention of the same token in the same channel within this window is not a new call. */
export const DUPLICATE_WINDOW_SEC = 7 * DAY;

/** DEAD: liquidity below this (USD) ... */
export const DEAD_LIQUIDITY_USD = 10_000;
/** ... OR total volume in the last 48h of the 7-day window below this (USD). */
export const DEAD_VOLUME_USD = 1_000;
export const DEAD_VOLUME_WINDOW_SEC = 48 * HOUR;

/** Grade eligibility: minimum scored calls in the trailing 30 days. */
export const GRADE_WINDOW_SEC = 30 * DAY;
export const MIN_CALLS_FOR_GRADE = 20;

/** Grade weights and cut-offs. */
export const WEIGHTS = { medianPercentile: 0.4, positive7d: 0.3, alive: 0.3 } as const;
export const GRADE_CUTOFFS = [
  { grade: "A", min: 80 },
  { grade: "B", min: 65 },
  { grade: "C", min: 50 },
  { grade: "D", min: 35 },
  { grade: "F", min: -Infinity },
] as const;

/** Cost model for FOLLOW$100 (live calls only). */
export const SWAP_FEE = 0.0025; // per side
