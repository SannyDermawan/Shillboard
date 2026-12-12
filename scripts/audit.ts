/**
 * Independent audit of 20 random scored calls.
 * Re-fetches prices through GeckoTerminal's free public API (no key, no cache), a separate path from the
 * CoinGecko Pro calls the pipeline makes, and recomputes P0 and the 24h return from scratch.
 * This checks our detection, timing, caching and math. It cannot catch a wrong price in the shared
 * on-chain source itself. Writes data/public/audit.json.
 */
import fs from "node:fs";
import path from "node:path";
import type { CallFile } from "../src/lib/public-types";
import { DATA, log, writeJson } from "./lib/util";

const GT = "https://api.geckoterminal.com/api/v2";
const N = Number(process.env.AUDIT_SAMPLE ?? 20);
const PRICE_TOL = 0.5; // % difference allowed on P0 (rounding, late trades re-indexed)
const RET_TOL = 1; // percentage points allowed on R24h

type Candle = [number, number, number, number, number, number];

let last = 0;
async function gt(p: string, q: Record<string, string | number>): Promise<any> {
  const wait = last + 2100 - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  last = Date.now();
  const url = `${GT}${p}?${new URLSearchParams(Object.entries(q).map(([k, v]) => [k, String(v)]))}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { accept: "application/json" } });
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 15000 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`${res.status} ${p}`);
    return res.json();
  }
  throw new Error(`rate limited ${p}`);
}

async function minutes(pool: string, mint: string, before: number, limit: number): Promise<Candle[]> {
  const body = await gt(`/networks/solana/pools/${pool}/ohlcv/minute`, { aggregate: 1, before_timestamp: before, limit, currency: "usd", token: mint });
  return ((body?.data?.attributes?.ohlcv_list ?? []) as number[][]).map((r) => r.map(Number) as Candle).sort((a, b) => a[0] - b[0]);
}

/** Deterministic shuffle so a given day's sample can be reproduced. */
function sample<T>(arr: T[], n: number, seed: number): T[] {
  const a = [...arr];
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

const diffPct = (a: number, b: number) => (100 * Math.abs(a - b)) / Math.abs(b);

async function main() {
  const dir = path.join(DATA, "public", "calls");
  const all = fs
    .readdirSync(dir)
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as CallFile)
    .filter((c) => c.call.status === "scored" && c.call.r24h !== null && c.call.pool && c.call.p0Ts && c.call.p0);
  const seed = Number(new Date().toISOString().slice(0, 10).replace(/-/g, ""));
  const picked = sample(all, N, seed);
  log(`auditing ${picked.length} of ${all.length} scored calls (seed ${seed})`);
  const rows = [];
  for (const { call: c } of picked) {
    const row: Record<string, unknown> = {
      slug: c.slug,
      channel: c.channel,
      symbol: c.symbol,
      pool: c.pool,
      p0Ts: c.p0Ts,
      ours: { p0: c.p0, r24h: c.r24h },
      geckoterminal: `https://www.geckoterminal.com/solana/pools/${c.pool}`,
    };
    try {
      const p0Ts = c.p0Ts!;
      const a = await minutes(c.pool!, c.mint, p0Ts + 60, 5);
      const p0c = a.find((k) => k[0] === p0Ts);
      const t24 = p0Ts + 86400;
      const b = await minutes(c.pool!, c.mint, t24 + 60, 240);
      const at = [...b].reverse().find((k) => k[0] <= t24 && k[0] >= p0Ts);
      const theirP0 = p0c ? p0c[4] : null;
      const theirR24 = theirP0 && at ? (100 * (at[4] - theirP0)) / theirP0 : null;
      const p0Diff = theirP0 ? diffPct(c.p0!, theirP0) : null;
      const rDiff = theirR24 !== null ? Math.abs(c.r24h! - theirR24) : null;
      const pass = p0Diff !== null && rDiff !== null && p0Diff <= PRICE_TOL && rDiff <= RET_TOL;
      Object.assign(row, { theirs: { p0: theirP0, r24h: theirR24 }, p0DiffPct: p0Diff, r24hDiffPp: rDiff, result: pass ? "match" : theirP0 === null || !at ? "no_candle" : "mismatch" });
    } catch (e) {
      Object.assign(row, { result: "error", error: (e as Error).message });
    }
    log(`${row.result} ${c.slug}`);
    rows.push(row);
  }
  const matches = rows.filter((r) => r.result === "match").length;
  const out = {
    ranAt: new Date().toISOString(),
    seed,
    source: "GeckoTerminal public API v2, minute OHLCV, no cache",
    tolerance: { p0Pct: PRICE_TOL, r24hPp: RET_TOL },
    sampled: rows.length,
    matches,
    rows,
  };
  writeJson(path.join(DATA, "public", "audit.json"), out, true);
  log(`audit: ${matches}/${rows.length} match`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
