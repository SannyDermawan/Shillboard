import { maskSignature } from "./format";
import type { PublicCall } from "./public-types";
import { median } from "./scoring/grade";

const DAY = 86400;

export interface TokenGroup {
  mint: string;
  symbol: string | null;
  name: string | null;
  image: string | null;
  count: number;
  firstTs: number;
  lastTs: number;
  bestR24h: number | null;
  medianR24h: number | null;
  dead: boolean | null;
  lastSlug: string;
}

export interface AuthorStat {
  name: string;
  calls: number;
  medianR24h: number | null;
  winRate: number | null;
}

export interface ChannelDetail {
  winRate24h: number | null;
  winRate7d: number | null;
  medianR1h: number | null;
  medianR24h: number | null;
  medianR7d: number | null;
  callsPerWeek: number | null;
  repeatShare: number | null;
  tokens: TokenGroup[];
  perDay: { day: number; calls: number; up: number; down: number; dead: number }[];
  /** Calls by hour of day (UTC), all tracked calls. */
  perHour: number[];
  authors: AuthorStat[];
  bestByPeak: PublicCall[];
  best7d: PublicCall[];
  flowTotals: { postBuyUsd: number; preBuyUsd: number; calls: number } | null;
}

const vals = (xs: (number | null | undefined)[]) => xs.filter((v): v is number => v !== null && v !== undefined && Number.isFinite(v));
const winRate = (xs: number[]) => (xs.length ? (100 * xs.filter((v) => v > 0).length) / xs.length : null);

/** Everything the channel page shows beyond the grade, from the channel's public calls. */
export function channelDetail(calls: PublicCall[], now: number, days = 45): ChannelDetail {
  const scored = calls.filter((c) => c.status === "scored");
  const r24 = vals(scored.map((c) => c.r24h));
  const r7 = vals(scored.map((c) => c.r7d));

  const byMint = new Map<string, PublicCall[]>();
  for (const c of calls) (byMint.get(c.mint) ?? byMint.set(c.mint, []).get(c.mint)!).push(c);
  const tokens: TokenGroup[] = [...byMint.values()]
    .map((list) => {
      const sorted = [...list].sort((a, b) => a.ts - b.ts);
      const last = sorted[sorted.length - 1];
      const rs = vals(sorted.map((c) => c.r24h));
      return {
        mint: last.mint,
        symbol: last.symbol,
        name: last.name,
        image: last.image,
        count: list.length,
        firstTs: sorted[0].ts,
        lastTs: last.ts,
        bestR24h: rs.length ? Math.max(...rs) : null,
        medianR24h: median(rs),
        dead: sorted.some((c) => c.dead === true) ? true : sorted.some((c) => c.dead === false) ? false : null,
        lastSlug: last.slug,
      };
    })
    .sort((a, b) => b.count - a.count || b.lastTs - a.lastTs);

  const start = Math.floor((now - days * DAY) / DAY) * DAY;
  const perDay: ChannelDetail["perDay"] = [];
  for (let d = start; d <= now; d += DAY) perDay.push({ day: d, calls: 0, up: 0, down: 0, dead: 0 });
  for (const c of calls) {
    const i = Math.floor((c.ts - start) / DAY);
    if (i < 0 || i >= perDay.length) continue;
    const b = perDay[i];
    b.calls++;
    if (c.dead) b.dead++;
    else if ((c.r7d ?? c.r24h) !== null && (c.r7d ?? c.r24h)! > 0) b.up++;
    else if ((c.r7d ?? c.r24h) !== null) b.down++;
  }

  const perHour = new Array<number>(24).fill(0);
  for (const c of calls) perHour[new Date(c.ts * 1000).getUTCHours()]++;

  const span = calls.length ? Math.max(7 * DAY, now - Math.min(...calls.map((c) => c.ts))) : 0;
  const authors = new Map<string, PublicCall[]>();
  for (const c of calls) if (c.author) { const a = maskSignature(c.author); (authors.get(a) ?? authors.set(a, []).get(a)!).push(c); }

  const withFlow = scored.filter((c) => c.flow && c.flow.trades > 0);
  return {
    winRate24h: winRate(r24),
    winRate7d: winRate(r7),
    medianR1h: median(vals(scored.map((c) => c.r1h))),
    medianR24h: median(r24),
    medianR7d: median(r7),
    callsPerWeek: span ? (calls.length * 7 * DAY) / span : null,
    repeatShare: byMint.size ? (100 * tokens.filter((t) => t.count > 1).length) / byMint.size : null,
    tokens,
    perDay,
    perHour,
    authors: [...authors]
      .map(([name, list]) => {
        const rs = vals(list.map((c) => c.r24h));
        return { name, calls: list.length, medianR24h: median(rs), winRate: winRate(rs) };
      })
      .sort((a, b) => b.calls - a.calls),
    bestByPeak: [...scored].filter((c) => c.peak7d !== null).sort((a, b) => (b.peak7d as number) - (a.peak7d as number)).slice(0, 5),
    best7d: [...scored].filter((c) => c.r7d !== null).sort((a, b) => (b.r7d as number) - (a.r7d as number)).slice(0, 5),
    flowTotals: withFlow.length
      ? {
          postBuyUsd: withFlow.reduce((s, c) => s + c.flow!.postBuyUsd, 0),
          preBuyUsd: withFlow.reduce((s, c) => s + c.flow!.preBuyUsd, 0),
          calls: withFlow.length,
        }
      : null,
  };
}
