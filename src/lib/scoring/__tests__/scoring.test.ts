import { describe, expect, it } from "vitest";
import {
  computeCallerStats,
  DAY,
  detectCalls,
  extractMints,
  findP0,
  follow100,
  formatPct,
  gradeFor,
  HOUR,
  MINUTE,
  percentileRank,
  round,
  scoreCall,
  type Call,
  type CallResult,
  type Candle,
  type ChannelMessage,
} from "..";

const BONK = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";
const WIF = "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm";
const T0 = Date.UTC(2026, 10, 1, 12, 0, 0) / 1000; // 2026-11-01 12:00:00 UTC

const msg = (id: number, ts: number, text: string, channel = "alpha"): ChannelMessage => ({
  channel,
  messageId: id,
  ts,
  text,
  url: `https://t.me/${channel}/${id}`,
});

/** Flat series of candles at `step` seconds with a price function. */
function series(from: number, to: number, step: number, price: (t: number) => number, vol = 5000): Candle[] {
  const out: Candle[] = [];
  for (let t = from; t <= to; t += step) {
    const p = price(t);
    out.push([t, p, p * 1.01, p * 0.99, p, vol]);
  }
  return out;
}

describe("call detection", () => {
  it("extracts valid Solana mints and ignores junk, wSOL and stablecoins", () => {
    const text = `🚀 NEW CALL ${BONK}\nchart https://dexscreener.com/solana/${WIF}\nbuy with So11111111111111111111111111111111111111112 or EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v 0x1234 notAnAddress`;
    expect(extractMints(text)).toEqual([BONK, WIF]);
  });

  it("rejects base58-looking strings that do not decode to 32 bytes", () => {
    expect(extractMints("1111111111111111111111111111111111111111111")).toEqual([]);
  });

  it("ticker-only messages are not calls", () => {
    expect(detectCalls([msg(1, T0, "$BONK looking strong, send it")])).toEqual([]);
  });

  it("a repeat of the same token in the same channel within 7 days is not a new call", () => {
    const calls = detectCalls([
      msg(1, T0, `ape ${BONK}`),
      msg(2, T0 + 2 * DAY, `still holding ${BONK}`),
      msg(3, T0 + 8 * DAY, `back again ${BONK}`),
      msg(4, T0 + HOUR, `same token other channel ${BONK}`, "beta"),
    ]);
    expect(calls.map((c) => c.messageId)).toEqual([1, 4, 3]);
  });

  it("processes messages in time order even when given out of order", () => {
    const calls = detectCalls([msg(2, T0 + DAY, `${BONK}`), msg(1, T0, `${BONK}`)]);
    expect(calls).toHaveLength(1);
    expect(calls[0].messageId).toBe(1);
  });
});

describe("returns", () => {
  const call: Call = detectCalls([msg(10, T0 + 30, `call ${BONK}`)])[0];
  const now = T0 + 10 * DAY;

  it("P0 is the close of the first 1m candle starting at/after the message", () => {
    const minute: Candle[] = [
      [T0, 1, 1, 1, 0.5, 1],
      [T0 + MINUTE, 1, 1, 1, 1.0, 1],
    ];
    expect(findP0(minute, T0 + 30)?.[4]).toBe(1.0);
  });

  it("no candle within 10 minutes -> no_data (counted separately, not scored)", () => {
    const minute: Candle[] = [[T0 + 30 + 11 * MINUTE, 1, 1, 1, 1, 1]];
    const r = scoreCall(call, { pool: "P", minute, hour: [] }, now);
    expect(r.status).toBe("no_data");
    expect(r.r24h).toBeNull();
  });

  it("computes 1h / 24h / 7d returns and peak from candles", () => {
    const p = (t: number) => (t < T0 + 2 * HOUR ? 1 : t < T0 + 3 * DAY ? 1.5 : 0.8);
    const minute = series(T0 + MINUTE, T0 + 2 * HOUR, MINUTE, (t) => (t < T0 + HOUR ? 1 : 1.2));
    const hour = series(T0 + HOUR, T0 + 8 * DAY, HOUR, p, 50_000);
    const r = scoreCall(call, { pool: "P", minute, hour, liquidityUsd: 80_000 }, now);
    expect(r.status).toBe("scored");
    expect(r.p0).toBe(1);
    expect(r.r1h).toBeCloseTo(20, 6);
    expect(r.r24h).toBeCloseTo(50, 6);
    expect(r.r7d).toBeCloseTo(-20, 6);
    expect(r.peak7d).toBeCloseTo(51.5, 6); // high = close * 1.01
    expect(r.dead).toBe(false);
  });

  it("returns stay null (pending) until each horizon is reached", () => {
    const minute = series(T0 + MINUTE, T0 + 2 * HOUR, MINUTE, () => 1);
    const r = scoreCall(call, { pool: "P", minute, hour: [] }, T0 + 3 * HOUR);
    expect(r.r1h).toBe(0);
    expect(r.r24h).toBeNull();
    expect(r.r7d).toBeNull();
    expect(r.dead).toBeNull();
  });

  it("a token that stopped trading keeps its last price (carry forward) and is DEAD", () => {
    const minute = series(T0 + MINUTE, T0 + HOUR + 5 * MINUTE, MINUTE, () => 1);
    const hour = series(T0 + HOUR, T0 + 2 * DAY, HOUR, () => 0.05, 3000);
    const r = scoreCall(call, { pool: "P", minute, hour, liquidityUsd: 900 }, now);
    expect(r.r7d).toBeCloseTo(-95, 6);
    expect(r.dead).toBe(true);
    expect(r.deadReason).toBe("both");
  });

  it("DEAD by liquidity alone when volume is still there", () => {
    const minute = series(T0 + MINUTE, T0 + 2 * HOUR, MINUTE, () => 1);
    const hour = series(T0 + HOUR, T0 + 8 * DAY, HOUR, () => 1, 100_000);
    const r = scoreCall(call, { pool: "P", minute, hour, liquidityUsd: 9_999 }, now);
    expect(r.dead).toBe(true);
    expect(r.deadReason).toBe("liquidity");
  });

  it("no pool on CoinGecko -> no_pool", () => {
    expect(scoreCall(call, null, now).status).toBe("no_pool");
  });

  it("uses precise minute windows for 24h when provided", () => {
    const minute = series(T0 + MINUTE, T0 + 2 * HOUR, MINUTE, () => 1);
    const hour = series(T0 + HOUR, T0 + 8 * DAY, HOUR, () => 3, 50_000);
    const at24 = series(T0 + MINUTE + DAY - 30 * MINUTE, T0 + MINUTE + DAY, MINUTE, () => 2);
    const r = scoreCall(call, { pool: "P", minute, hour, minuteAt: { h24: at24 }, liquidityUsd: 1e6 }, now);
    expect(r.r24h).toBeCloseTo(100, 6);
  });
});

describe("time zones", () => {
  it("all timestamps are UTC seconds: a call at 23:59:30 UTC uses the 00:00 UTC candle", () => {
    const ts = Date.UTC(2026, 10, 30, 23, 59, 30) / 1000;
    const midnight = Date.UTC(2026, 11, 1, 0, 0, 0) / 1000;
    const minute: Candle[] = [
      [midnight - MINUTE, 1, 1, 1, 9, 1],
      [midnight, 1, 1, 1, 2, 1],
    ];
    expect(findP0(minute, ts)?.[0]).toBe(midnight);
    expect(new Date(midnight * 1000).toISOString()).toBe("2026-12-01T00:00:00.000Z");
  });
});

describe("rounding and formatting", () => {
  it("rounds half away from zero", () => {
    expect(round(1.25, 1)).toBe(1.3);
    expect(round(-1.25, 1)).toBe(-1.3);
    expect(round(1.005, 2)).toBe(1.01);
    expect(round(-0.04, 1)).toBe(0);
  });
  it("formats percentages with sign", () => {
    expect(formatPct(12.345)).toBe("+12.3%");
    expect(formatPct(-38)).toBe("-38.0%");
    expect(formatPct(0)).toBe("0.0%");
    expect(formatPct(null)).toBe("–");
  });
});

describe("grades", () => {
  it("cut-offs are inclusive", () => {
    expect(gradeFor(80)).toBe("A");
    expect(gradeFor(79.999)).toBe("B");
    expect(gradeFor(65)).toBe("B");
    expect(gradeFor(50)).toBe("C");
    expect(gradeFor(35)).toBe("D");
    expect(gradeFor(34.9)).toBe("F");
  });

  it("percentile rank handles ties and a single caller", () => {
    expect(percentileRank(5, [5])).toBe(50);
    expect(percentileRank(10, [1, 10, 20])).toBe(50);
    expect(percentileRank(10, [10, 10, 1])).toBe(75);
  });

  const asOf = T0 + 40 * DAY;
  function makeCaller(channel: string, n: number, r24: number, r7: number, dead: boolean) {
    const calls: Call[] = [];
    const results = new Map<string, CallResult>();
    for (let i = 0; i < n; i++) {
      const c: Call = { id: `${channel}:${i}`, channel, messageId: i, ts: asOf - 20 * DAY + i * HOUR, mint: BONK, url: "", excerpt: "" };
      calls.push(c);
      results.set(c.id, { callId: c.id, status: "scored", r1h: 0, r24h: r24, r7d: r7, peak7d: 0, dead, source: [] });
    }
    return { calls, results };
  }

  it("a caller with fewer than 20 scored calls in 30 days gets no grade", () => {
    const a = makeCaller("few", 19, 10, 10, false);
    const [s] = computeCallerStats(a.calls, a.results, asOf);
    expect(s.eligible).toBe(false);
    expect(s.grade).toBeNull();
  });

  it("calls older than 30 days do not count", () => {
    const a = makeCaller("old", 25, 10, 10, false);
    a.calls.forEach((c) => (c.ts -= 30 * DAY));
    expect(computeCallerStats(a.calls, a.results, asOf)).toHaveLength(0);
  });

  it("computes score = 0.4*pctile + 0.3*%pos7d + 0.3*(100-%dead)", () => {
    const good = makeCaller("good", 20, 30, 15, false);
    const bad = makeCaller("bad", 20, -40, -60, true);
    const calls = [...good.calls, ...bad.calls];
    const results = new Map([...good.results, ...bad.results]);
    const stats = computeCallerStats(calls, results, asOf);
    const g = stats.find((s) => s.channel === "good")!;
    const b = stats.find((s) => s.channel === "bad")!;
    expect(g.score).toBeCloseTo(0.4 * 100 + 0.3 * 100 + 0.3 * 100);
    expect(g.grade).toBe("A");
    expect(b.score).toBeCloseTo(0);
    expect(b.grade).toBe("F");
    expect(stats[0].channel).toBe("good");
  });
});

describe("FOLLOW$100", () => {
  it("applies two swap fees and price impact", () => {
    const v = follow100(0, 1_000_000);
    expect(v).toBeLessThan(100);
    expect(v).toBeGreaterThan(99.4);
    expect(follow100(-100, 50_000)).toBe(0);
  });
});
