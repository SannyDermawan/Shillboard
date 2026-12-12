import {
  GRADE_CUTOFFS,
  GRADE_WINDOW_SEC,
  MIN_CALLS_FOR_GRADE,
  WEIGHTS,
} from "./constants";
import type { Call, CallerStats, CallResult, Grade } from "./types";

export function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Percent of others strictly below `x` (ties count half). One caller alone gets 50. */
export function percentileRank(x: number, all: number[]): number {
  const others = [...all];
  const i = others.indexOf(x);
  if (i >= 0) others.splice(i, 1);
  if (!others.length) return 50;
  let below = 0;
  for (const o of others) below += o < x ? 1 : o === x ? 0.5 : 0;
  return (100 * below) / others.length;
}

export function gradeFor(score: number): Grade {
  for (const g of GRADE_CUTOFFS) if (score >= g.min) return g.grade as Grade;
  return "F";
}

/** Round half away from zero to `dp` decimals (avoids 1.005 -> 1.00 float surprises). */
export function round(x: number, dp = 1): number {
  const f = 10 ** dp;
  const v = Math.abs(x) * f;
  const r = Math.round(Number((v).toPrecision(15)));
  return (Math.sign(x) * r) / f || 0;
}

export function formatPct(x: number | null, dp = 1): string {
  if (x === null || !Number.isFinite(x)) return "–";
  const r = round(x, dp);
  return `${r > 0 ? "+" : ""}${r.toFixed(dp)}%`;
}

interface Row {
  call: Call;
  result: CallResult;
}

/** Per-caller stats over the trailing window ending at `asOf`, then percentile + grade. */
export function computeCallerStats(
  calls: Call[],
  results: Map<string, CallResult>,
  asOf: number,
  windowSec = GRADE_WINDOW_SEC,
): CallerStats[] {
  const start = asOf - windowSec;
  const byChannel = new Map<string, Row[]>();
  for (const call of calls) {
    if (call.ts < start || call.ts > asOf) continue;
    const result = results.get(call.id);
    if (!result) continue;
    const rows = byChannel.get(call.channel) ?? [];
    rows.push({ call, result });
    byChannel.set(call.channel, rows);
  }

  const stats: CallerStats[] = [];
  for (const [channel, rows] of byChannel) {
    const scored = rows.filter((r) => r.result.status === "scored").map((r) => r.result);
    const r24 = scored.map((r) => r.r24h).filter((v): v is number => v !== null);
    const r1 = scored.map((r) => r.r1h).filter((v): v is number => v !== null);
    const r7 = scored.map((r) => r.r7d).filter((v): v is number => v !== null);
    const deadKnown = scored.filter((r) => r.dead !== null);
    stats.push({
      channel,
      windowStart: start,
      windowEnd: asOf,
      totalCalls: rows.length,
      scoredCalls: scored.length,
      noDataCalls: rows.filter((r) => r.result.status === "no_data").length,
      medianR24h: median(r24),
      medianR1h: median(r1),
      pctPositive7d: r7.length ? (100 * r7.filter((v) => v > 0).length) / r7.length : null,
      pctDead: deadKnown.length
        ? (100 * deadKnown.filter((r) => r.dead).length) / deadKnown.length
        : null,
      medianPercentile: null,
      score: null,
      grade: null,
      eligible:
        scored.length >= MIN_CALLS_FOR_GRADE && r24.length > 0 && r7.length > 0 && deadKnown.length > 0,
    });
  }

  const eligible = stats.filter((s) => s.eligible);
  const medians = eligible.map((s) => s.medianR24h as number);
  for (const s of eligible) {
    s.medianPercentile = percentileRank(s.medianR24h as number, medians);
    s.score =
      WEIGHTS.medianPercentile * s.medianPercentile +
      WEIGHTS.positive7d * (s.pctPositive7d as number) +
      WEIGHTS.alive * (100 - (s.pctDead as number));
    s.grade = gradeFor(s.score);
  }
  return stats.sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || b.scoredCalls - a.scoredCalls);
}
