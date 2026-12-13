import path from "node:path";
import type { CallFlow, CallHolders } from "../../src/lib/public-types";
import { cgGet, currentPlan, NotFound } from "./coingecko";
import { DATA, log, nowSec, readJson, writeJson } from "./util";

/**
 * Extra on-chain context for each call, from CoinGecko endpoints that need an Analyst (or higher) plan:
 *
 *   - Trades within a time range by pool  -> who bought and sold in the 30 minutes before and after the post
 *   - Historical token holders chart      -> how many wallets held the token at the call and 7 days later
 *
 * Both are optional: with a Demo key or no key the pipeline skips them and the site hides those panels.
 */

export const FLOW_WINDOW_SEC = 30 * 60;
const MAX_TRADE_PAGES = 8; // 8 x 300 trades per hour around a call
const HOLDERS_REFRESH_SEC = 24 * 3600;

export const flowFile = (safeCallId: string) => path.join(DATA, "raw", "flow", `${safeCallId}.json`);
export const holdersFile = (mint: string) => path.join(DATA, "raw", "holders", `${mint}.json`);

export interface RawTrade {
  ts: number;
  kind: "buy" | "sell";
  usd: number;
  from: string;
}

/** Parse the trades endpoint body. Exported for tests. */
export function parseTrades(body: any): RawTrade[] {
  const out: RawTrade[] = [];
  for (const d of body?.data ?? []) {
    const a = d?.attributes ?? {};
    const ts = Math.floor(new Date(a.block_timestamp).getTime() / 1000);
    const usd = Number(a.volume_in_usd);
    if (!Number.isFinite(ts) || !Number.isFinite(usd) || (a.kind !== "buy" && a.kind !== "sell")) continue;
    if (a.is_anomalous === true) continue;
    out.push({ ts, kind: a.kind, usd, from: String(a.tx_from_address ?? "") });
  }
  return out;
}

/** Buy and sell flow in the windows before and after the post. Exported for tests. */
export function summarizeFlow(trades: RawTrade[], callTs: number, truncated: boolean): CallFlow {
  const pre = trades.filter((t) => t.ts >= callTs - FLOW_WINDOW_SEC && t.ts < callTs);
  const post = trades.filter((t) => t.ts >= callTs && t.ts <= callTs + FLOW_WINDOW_SEC);
  const sum = (xs: RawTrade[], k: RawTrade["kind"]) => Math.round(xs.filter((t) => t.kind === k).reduce((s, t) => s + t.usd, 0));
  const wallets = (xs: RawTrade[]) => new Set(xs.filter((t) => t.kind === "buy" && t.from).map((t) => t.from)).size;
  return {
    windowMin: FLOW_WINDOW_SEC / 60,
    preBuyUsd: sum(pre, "buy"),
    preSellUsd: sum(pre, "sell"),
    postBuyUsd: sum(post, "buy"),
    postSellUsd: sum(post, "sell"),
    preBuyers: wallets(pre),
    postBuyers: wallets(post),
    trades: pre.length + post.length,
    truncated,
  };
}

/** Trades in the pool from 30 minutes before to 30 minutes after the call. Closed windows are cached for good. */
export async function callFlow(safeCallId: string, pool: string, mint: string, callTs: number, now = nowSec()): Promise<CallFlow | null> {
  const file = flowFile(safeCallId);
  const prev = readJson<CallFlow | null>(file, null);
  if (prev) return prev;
  if (currentPlan() !== "pro") return null;
  const to = callTs + FLOW_WINDOW_SEC;
  if (to > now - 120) return null; // window not closed yet
  const trades: RawTrade[] = [];
  let cursor: string | null = null;
  let pages = 0;
  try {
    do {
      const params: Record<string, string | number> = {
        from: callTs - FLOW_WINDOW_SEC,
        to,
        token: mint,
        per_page: 300,
      };
      if (cursor) params.cursor = cursor;
      const body: any = await cgGet<any>(`/networks/solana/pools/${pool}/trades/range`, params, true);
      trades.push(...parseTrades(body));
      cursor = body?.meta?.next_cursor ?? null;
      pages++;
    } while (cursor && pages < MAX_TRADE_PAGES);
  } catch (e) {
    if (e instanceof NotFound) {
      const empty = summarizeFlow([], callTs, false);
      writeJson(file, empty, true);
      return empty;
    }
    log(`flow failed for ${safeCallId}: ${(e as Error).message.slice(0, 160)}`);
    return null;
  }
  const flow = summarizeFlow(trades, callTs, !!cursor);
  writeJson(file, flow, true);
  return flow;
}

interface HoldersStore {
  mint: string;
  fetchedAt: number;
  points: [number, number][]; // [ts, holders]
}

/** Parse the holders chart body. Exported for tests. */
export function parseHolders(body: any): [number, number][] {
  const list = body?.data?.attributes?.token_holders_list ?? [];
  const out: [number, number][] = [];
  for (const p of list) {
    const ts = Math.floor(new Date(p?.[0]).getTime() / 1000);
    const n = Number(p?.[1]);
    if (Number.isFinite(ts) && Number.isFinite(n)) out.push([ts, n]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}

/** Holder count closest to `ts` within `tol` seconds, or null. */
function nearest(points: [number, number][], ts: number, tol: number): [number, number] | null {
  let best: [number, number] | null = null;
  for (const p of points) if (Math.abs(p[0] - ts) <= tol && (!best || Math.abs(p[0] - ts) < Math.abs(best[0] - ts))) best = p;
  return best;
}

/** Holders at the call, 7 days later and latest. Exported for tests. */
export function holdersAround(points: [number, number][], callTs: number): CallHolders | null {
  if (!points.length) return null;
  const tol = 36 * 3600; // daily points
  const at = nearest(points, callTs, tol);
  const after = nearest(points, callTs + 7 * 86400, tol);
  const latest = points[points.length - 1];
  return {
    atCall: at ? at[1] : null,
    after7d: after ? after[1] : null,
    growth7dPct: at && after && at[1] > 0 ? Math.round((1000 * (after[1] - at[1])) / at[1]) / 10 : null,
    latest: latest[1],
    latestTs: latest[0],
  };
}

/** Daily holder counts for the last 30 days, refreshed at most once a day. */
export async function tokenHolders(mint: string, now = nowSec()): Promise<[number, number][] | null> {
  const file = holdersFile(mint);
  const prev = readJson<HoldersStore | null>(file, null);
  if (prev && now - prev.fetchedAt < HOLDERS_REFRESH_SEC) return prev.points;
  if (currentPlan() !== "pro") return prev?.points ?? null;
  try {
    const body = await cgGet<any>(`/networks/solana/tokens/${mint}/holders_chart`, { days: 30 });
    const fresh = parseHolders(body);
    // Keep older points we already had, so calls older than 30 days still find their day.
    const merged = new Map<number, number>((prev?.points ?? []).map((p) => [p[0], p[1]]));
    for (const [t, n] of fresh) merged.set(t, n);
    const points = [...merged].sort((a, b) => a[0] - b[0]) as [number, number][];
    writeJson(file, { mint, fetchedAt: now, points } satisfies HoldersStore, true);
    return points;
  } catch (e) {
    if (e instanceof NotFound) {
      writeJson(file, { mint, fetchedAt: now, points: prev?.points ?? [] } satisfies HoldersStore, true);
      return prev?.points ?? [];
    }
    log(`holders failed for ${mint}: ${(e as Error).message.slice(0, 160)}`);
    return prev?.points ?? null;
  }
}
