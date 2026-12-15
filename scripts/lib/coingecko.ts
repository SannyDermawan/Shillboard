import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Candle } from "../../src/lib/scoring/types";
import { DATA, limiter, log, nowSec, readJson, sleep, writeJson } from "./util";

/**
 * CoinGecko on-chain (GeckoTerminal) client. All calls are server-side; the key never
 * reaches the browser. Plans:
 *  - pro  : https://pro-api.coingecko.com/api/v3/onchain   header x-cg-pro-api-key  (Analyst: 500/min)
 *  - demo : https://api.coingecko.com/api/v3/onchain       header x-cg-demo-api-key (100/min in PRD; we use 25/min)
 *  - none : https://api.geckoterminal.com/api/v2           keyless public API (~30/min)
 * Immutable past data is cached on disk (data/cache/cg/), so re-runs cost no calls.
 */
type Plan = "pro" | "demo" | "none";

const KEY = process.env.COINGECKO_API_KEY?.trim() || "";
let plan: Plan = (process.env.COINGECKO_PLAN as Plan) || (KEY ? "pro" : "none");
const CACHE_DIR = path.join(DATA, "cache", "cg");

const PER_MIN: Record<Plan, number> = { pro: 400, demo: 25, none: 25 };
const intervalFor = (p: Plan) => Number(process.env.CG_INTERVAL_MS ?? 60_000 / PER_MIN[p]);
let throttle = limiter(intervalFor(plan));
export let callsMade = 0;
export let cacheHits = 0;

function base(): { url: string; headers: Record<string, string> } {
  if (plan === "pro") return { url: "https://pro-api.coingecko.com/api/v3/onchain", headers: { "x-cg-pro-api-key": KEY } };
  if (plan === "demo") return { url: "https://api.coingecko.com/api/v3/onchain", headers: { "x-cg-demo-api-key": KEY } };
  return { url: "https://api.geckoterminal.com/api/v2", headers: {} };
}

export const currentPlan = () => plan;
export const endpointLabel = (p: string) =>
  plan === "none" ? `GeckoTerminal API ${p}` : `CoinGecko API /onchain${p}`;

/** Detect which plan the key belongs to (Analyst keys are "pro"). */
export async function detectPlan(): Promise<Plan> {
  if (!KEY) return (plan = "none");
  for (const p of ["pro", "demo"] as Plan[]) {
    plan = p;
    const { url, headers } = base();
    const res = await fetch(`${url}/networks?page=1`, { headers: { ...headers, accept: "application/json" } });
    callsMade++;
    if (res.ok) {
      throttle = limiter(intervalFor(plan));
      log(`coingecko plan: ${plan}`);
      return plan;
    }
  }
  log("coingecko key rejected by pro and demo; falling back to keyless GeckoTerminal");
  plan = "none";
  throttle = limiter(intervalFor(plan));
  return plan;
}

export class NotFound extends Error {}

/**
 * GET with retry. `cacheable` responses are written to disk and reused forever
 * (only pass true for data that can no longer change, e.g. candles fully in the past).
 */
export async function cgGet<T = any>(p: string, params: Record<string, string | number> = {}, cacheable = false): Promise<T> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  const rel = `${p}${qs ? `?${qs}` : ""}`;
  const file = path.join(CACHE_DIR, crypto.createHash("sha1").update(rel).digest("hex") + ".json");
  if (cacheable && fs.existsSync(file)) {
    cacheHits++;
    return readJson<{ body: T }>(file, { body: null as T }).body;
  }
  for (let attempt = 0; attempt < 6; attempt++) {
    await throttle();
    const { url, headers } = base();
    callsMade++;
    let res: Response;
    try {
      res = await fetch(`${url}${rel}`, { headers: { ...headers, accept: "application/json" } });
    } catch (e) {
      log(`cg network error ${rel}: ${(e as Error).message}`);
      await sleep(3000 * (attempt + 1));
      continue;
    }
    if (res.status === 404) throw new NotFound(rel);
    if (res.status === 408 || res.status === 429 || res.status >= 500) {
      const wait = res.status === 429 ? 15_000 * (attempt + 1) : 3000 * (attempt + 1);
      log(`cg ${res.status} on ${p}; retry in ${wait / 1000}s`);
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status} for ${p}: ${(await res.text()).slice(0, 200)}`);
    const body = (await res.json()) as T;
    if (cacheable) writeJson(file, { rel, fetchedAt: new Date().toISOString(), body });
    return body;
  }
  throw new Error(`CoinGecko retries exhausted for ${p}`);
}

export interface PoolInfo {
  address: string;
  dex: string;
  name: string;
  reserveUsd: number;
  baseTokenAddress: string;
  createdAt: string | null;
}

/** All Solana pools for a token (first page, top by volume/liquidity), largest liquidity first. */
export async function tokenPools(mint: string): Promise<PoolInfo[]> {
  const body = await cgGet<any>(`/networks/solana/tokens/${mint}/pools`, { page: 1 });
  const pools: PoolInfo[] = (body?.data ?? []).map((d: any) => ({
    address: d.attributes?.address,
    dex: d.relationships?.dex?.data?.id ?? "",
    name: d.attributes?.name ?? "",
    reserveUsd: Number(d.attributes?.reserve_in_usd ?? 0),
    baseTokenAddress: String(d.relationships?.base_token?.data?.id ?? "").replace(/^solana_/, ""),
    createdAt: d.attributes?.pool_created_at ?? null,
  }));
  return pools.filter((p) => p.address).sort((a, b) => b.reserveUsd - a.reserveUsd);
}

/** Resolve a pool address (e.g. from a dexscreener link) to its base token mint. */
export async function poolBaseToken(poolAddress: string): Promise<string | null> {
  try {
    const body = await cgGet<any>(`/networks/solana/pools/${poolAddress}`);
    const id = body?.data?.relationships?.base_token?.data?.id as string | undefined;
    return id ? id.replace(/^solana_/, "") : null;
  } catch (e) {
    if (e instanceof NotFound) return null;
    throw e;
  }
}

export interface TokenMeta {
  address: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
}

export async function tokenMeta(mint: string): Promise<TokenMeta | null> {
  try {
    const body = await cgGet<any>(`/networks/solana/tokens/${mint}`);
    const a = body?.data?.attributes ?? {};
    return {
      address: mint,
      name: a.name ?? "",
      symbol: a.symbol ?? "",
      imageUrl: a.image_url && a.image_url !== "missing.png" ? a.image_url : null,
    };
  } catch (e) {
    if (e instanceof NotFound) return null;
    throw e;
  }
}

/**
 * OHLCV candles in USD for the base token. Ascending by time.
 * Cached on disk when the whole requested window is at least 2 hours in the past.
 */
export async function ohlcv(
  pool: string,
  timeframe: "minute" | "hour",
  beforeTs: number,
  limit: number,
  /** Price the called token itself, whichever side of the pool it is on. */
  tokenAddress: string,
): Promise<{ candles: Candle[]; rel: string }> {
  const params = { aggregate: 1, before_timestamp: beforeTs, limit, currency: "usd", token: tokenAddress };
  const p = `/networks/solana/pools/${pool}/ohlcv/${timeframe}`;
  const body = await cgGet<any>(p, params, beforeTs < nowSec() - 2 * 3600);
  const list: Candle[] = (body?.data?.attributes?.ohlcv_list ?? []).map((r: number[]) => [
    Number(r[0]), Number(r[1]), Number(r[2]), Number(r[3]), Number(r[4]), Number(r[5]),
  ]);
  list.sort((a, b) => a[0] - b[0]);
  return { candles: list, rel: `${p}?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}` };
}
