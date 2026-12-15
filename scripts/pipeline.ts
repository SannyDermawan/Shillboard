/**
 * Shillboard data pipeline.
 *
 *   1. Read public Telegram channels (t.me/s preview), store raw messages.
 *   2. Detect calls (messages that contain a Solana token mint).
 *   3. Resolve each mint on CoinGecko (pools, token info), fetch OHLCV windows.
 *   4. Score every call and grade every caller (src/lib/scoring).
 *   5. Write the JSON the website reads (data/public/).
 *
 * Usage: npx tsx scripts/pipeline.ts [--skip-telegram] [--skip-market] [--channels a,b]
 * Env:   COINGECKO_API_KEY (optional; keyless GeckoTerminal fallback otherwise)
 */
import fs from "node:fs";
import path from "node:path";
import {
  DAY,
  HOUR,
  MINUTE,
  METHODOLOGY_VERSION,
  detectCalls,
  extractMints,
  findP0,
  scoreCall,
  type Call,
  type CallResult,
  type Candle,
  type ChannelMessage,
} from "../src/lib/scoring";
import {
  callsMade,
  cacheHits,
  currentPlan,
  detectPlan,
  endpointLabel,
  NotFound,
  ohlcv,
  poolBaseToken,
  tokenMeta,
  tokenPools,
} from "./lib/coingecko";
import { fetchChannel } from "./lib/telegram";
import { DATA, log, nowSec, readJson, writeJson } from "./lib/util";
import { buildPublic } from "./build-public";
import { callFlow, tokenHolders } from "./lib/enrich";
import { safeId } from "./lib/stores";
import { marketFile, tgFile, tokenFile, type ChannelInfo, type ChannelStore, type MarketStore, type TokenStore } from "./lib/stores";


/** How far back calls are collected. */
export const BACKFILL_DAYS = Number(process.env.BACKFILL_DAYS ?? 45);
/** Per channel, only the most recent N calls inside the backfill window are scored. */
export const MAX_CALLS_PER_CHANNEL = Number(process.env.MAX_CALLS_PER_CHANNEL ?? 150);
const MAX_PAGES = Number(process.env.MAX_TELEGRAM_PAGES ?? 60);
const MAX_POOLS_TRIED = 3;
const TOKEN_REFRESH_SEC = 12 * HOUR;

async function stepTelegram(channels: ChannelInfo[], now: number) {
  const since = now - (BACKFILL_DAYS + 1) * DAY;
  for (const ch of channels) {
    const file = tgFile(ch.username);
    const store = readJson<ChannelStore>(file, { username: ch.username, fetchedAt: null, previewDisabled: false, messages: [] });
    const ids = store.messages.map((m) => m.messageId);
    const knownMaxId = ids.length ? Math.max(...ids) : undefined;
    const knownMinId = ids.length ? Math.min(...ids) : undefined;
    const knownMinTs = store.messages.length ? Math.min(...store.messages.map((m) => m.ts)) : undefined;
    const { messages, previewDisabled, title, subscribers } = await fetchChannel(ch.username, {
      sinceTs: since,
      knownMaxId,
      knownMinId,
      knownMinTs,
      maxPages: MAX_PAGES,
    });
    const merged = new Map(store.messages.map((m) => [m.messageId, m]));
    for (const m of messages) merged.set(m.messageId, m);
    const keep = [...merged.values()]
      .filter((m) => m.ts >= now - 90 * DAY)
      .sort((a, b) => a.messageId - b.messageId);
    writeJson(file, {
      username: ch.username,
      fetchedAt: new Date(now * 1000).toISOString(),
      previewDisabled,
      title: title ?? store.title,
      subscribers: subscribers ?? store.subscribers ?? null,
      messages: keep,
    });
  }
}

/** Resolve an address seen in a message to a token mint (or null when CoinGecko has no Solana pool for it). */
async function resolveAddress(addr: string, now: number): Promise<TokenStore> {
  const file = tokenFile(addr);
  const cached = readJson<TokenStore | null>(file, null);
  if (cached && now - cached.checkedAt < TOKEN_REFRESH_SEC) return cached;
  // Known non-tokens and unknowns are re-checked at most once a day.
  if (cached && cached.kind === "unknown" && now - cached.checkedAt < DAY) return cached;

  let store: TokenStore = { address: addr, kind: "unknown", mint: null, meta: null, pools: [], checkedAt: now };
  try {
    const pools = await tokenPools(addr);
    if (pools.length) {
      store = { ...store, kind: "token", mint: addr, pools, meta: cached?.meta ?? (await tokenMeta(addr)) };
    }
  } catch (e) {
    if (!(e instanceof NotFound)) throw e;
  }
  if (store.kind === "unknown") {
    const base = await poolBaseToken(addr);
    if (base && base !== addr) {
      store = { ...store, kind: "pool", mint: base };
    }
  }
  writeJson(file, store, true);
  return store;
}

async function tokenFor(mint: string, now: number): Promise<TokenStore | null> {
  const t = await resolveAddress(mint, now);
  return t.kind === "token" ? t : null;
}

const MINUTE_WINDOW = 80; // candles: P0 (<=10 min) + 1h + margin

async function fetchMarket(call: Call, token: TokenStore, now: number): Promise<MarketStore> {
  const file = marketFile(call.id);
  const prev = readJson<MarketStore | null>(file, null);
  if (prev?.complete) return prev;

  const st: MarketStore = prev ?? {
    callId: call.id,
    mint: call.mint,
    pool: null,
    poolsTried: [],
    minute: [],
    hour: [],
    minuteAt: {},
    liquidityUsd: null,
    liquidityKind: null,
    liquidityAt: null,
    source: [],
    updatedAt: 0,
    complete: false,
  };
  const src = (endpoint: string) => {
    st.source = st.source.filter((x) => x.endpoint !== endpoint);
    st.source.push({ endpoint, params: {}, fetchedAt: new Date().toISOString() });
  };
  const minuteBefore = Math.min(call.ts + HOUR + 15 * MINUTE, now);

  // 1) Entry window: try pools by liquidity until one has a 1m candle within 10 minutes of the call.
  if (!st.pool || st.minute.length === 0 || !findP0(st.minute, call.ts) || (prev && prev.updatedAt < call.ts + HOUR + 15 * MINUTE)) {
    const order = st.pool ? [st.pool, ...token.pools.map((p) => p.address).filter((a) => a !== st.pool)] : token.pools.map((p) => p.address);
    let chosen: string | null = null;
    for (const pool of order.slice(0, MAX_POOLS_TRIED)) {
      const r = await ohlcv(pool, "minute", minuteBefore, MINUTE_WINDOW, call.mint);
      if (!st.poolsTried.includes(pool)) st.poolsTried.push(pool);
      src(endpointLabel(r.rel));
      if (findP0(r.candles, call.ts) || now < call.ts + 10 * MINUTE) {
        chosen = pool;
        st.minute = r.candles.filter((c) => c[0] >= call.ts - 5 * MINUTE);
        break;
      }
    }
    st.pool = chosen ?? token.pools[0]?.address ?? null;
    if (!chosen) st.minute = [];
  }

  const p0c = findP0(st.minute, call.ts);
  if (st.pool && p0c) {
    const p0Ts = p0c[0];
    const end7 = p0Ts + 7 * DAY;
    // 2) Hourly candles across the 7-day window (one request, limit 172).
    if (st.hour.length === 0 || st.updatedAt < Math.min(end7 + HOUR, now) - HOUR) {
      const before = Math.min(end7 + HOUR, now);
      const r = await ohlcv(st.pool, "hour", before, 172, call.mint);
      src(endpointLabel(r.rel));
      st.hour = r.candles.filter((c) => c[0] >= p0Ts - HOUR);
    }
    // 3) Precise 1m candles ending at the 24h and 7d targets.
    for (const [key, h] of [["h24", DAY], ["d7", 7 * DAY]] as const) {
      const t = p0Ts + h;
      if (now >= t + 2 * MINUTE && !st.minuteAt[key]?.length) {
        const r = await ohlcv(st.pool, "minute", t + MINUTE, 30, call.mint);
        src(endpointLabel(r.rel));
        st.minuteAt[key] = r.candles;
      }
    }
    // Liquidity used for DEAD.
    const poolNow = token.pools.find((p) => p.address === st.pool);
    if (poolNow) {
      const live = token.checkedAt - call.ts <= 30 * MINUTE && token.checkedAt >= call.ts;
      if (live && st.liquidityKind !== "at_call") {
        st.liquidityUsd = poolNow.reserveUsd;
        st.liquidityKind = "at_call";
        st.liquidityAt = token.checkedAt;
      } else if (st.liquidityKind !== "at_call" && st.liquidityKind !== "at_window_close") {
        st.liquidityUsd = poolNow.reserveUsd;
        st.liquidityKind = now >= end7 ? "at_window_close" : "current";
        st.liquidityAt = token.checkedAt;
      }
    }
    st.complete = now >= end7 + HOUR && !!st.minuteAt.d7?.length && st.hour.length > 0 && st.liquidityKind !== "current";
  } else if (now > call.ts + 2 * HOUR) {
    st.complete = true; // no_data: nothing more will appear
  }
  st.updatedAt = now;
  writeJson(file, st);
  return st;
}

/** Telegram public usernames: 5-32 chars, letters, digits and underscores, starting with a letter. */
export const USERNAME_RE = /^[A-Za-z][A-Za-z0-9_]{4,31}$/;

export function loadChannels(): ChannelInfo[] {
  const curated = readJson<ChannelInfo[]>(path.join(DATA, "channels.json"), []).map((c) => ({ ...c, group: "curated" as const }));
  const seen = new Set(curated.map((c) => c.username.toLowerCase()));
  const community = readJson<ChannelInfo[]>(path.join(DATA, "channels.community.json"), [])
    .filter((c) => USERNAME_RE.test(c.username) && !seen.has(c.username.toLowerCase()))
    .map((c) => ({ ...c, group: "community" as const }));
  return [...curated, ...community];
}

export function loadMessages(channels: ChannelInfo[]): ChannelMessage[] {
  return channels.flatMap((c) => readJson<ChannelStore>(tgFile(c.username), { username: c.username, fetchedAt: null, previewDisabled: false, messages: [] }).messages);
}

/** Apply the per-channel cap: keep the most recent N calls inside the backfill window. */
export function capCalls(calls: Call[], now: number): Call[] {
  const since = now - BACKFILL_DAYS * DAY;
  const byCh = new Map<string, Call[]>();
  for (const c of calls) {
    if (c.ts < since) continue;
    (byCh.get(c.channel) ?? byCh.set(c.channel, []).get(c.channel)!).push(c);
  }
  return [...byCh.values()].flatMap((cs) => cs.sort((a, b) => b.ts - a.ts).slice(0, MAX_CALLS_PER_CHANNEL));
}

const ENRICH_MAX_FLOWS = Number(process.env.ENRICH_MAX_FLOWS ?? 900);
const ENRICH_MAX_HOLDERS = Number(process.env.ENRICH_MAX_HOLDERS ?? 900);

/** Analyst-plan extras: trade flow around each call and holder counts per token (newest calls first). */
async function stepEnrich(calls: Call[], results: Map<string, CallResult>, now: number, onlyChannels?: Set<string>) {
  if (currentPlan() !== "pro") {
    log("enrich: skipped (needs a CoinGecko Analyst or higher plan)");
    return;
  }
  // A "Check a channel" run only enriches the new channels, so the visitor gets an answer quickly.
  const scored = calls
    .filter((c) => !onlyChannels || onlyChannels.has(c.channel.toLowerCase()))
    .filter((c) => results.get(c.id)?.status === "scored" && results.get(c.id)?.pool)
    .sort((a, b) => b.ts - a.ts);
  let flows = 0;
  for (const c of scored) {
    if (flows >= ENRICH_MAX_FLOWS) break;
    const before = callsMade;
    await callFlow(safeId(c.id), results.get(c.id)!.pool!, c.mint, c.ts, now);
    if (callsMade > before) flows++;
  }
  const mints = [...new Set(scored.filter((c) => c.ts >= now - 45 * DAY).map((c) => c.mint))];
  let holders = 0;
  for (const m of mints) {
    if (holders >= ENRICH_MAX_HOLDERS) break;
    const before = callsMade;
    await tokenHolders(m, now);
    if (callsMade > before) holders++;
  }
  log(`enrich: ${flows} trade windows and ${holders} holder charts fetched (api calls ${callsMade})`);
}

export async function runPipeline(argv: string[] = process.argv.slice(2), now = nowSec()) {
  const flag = (f: string) => argv.includes(f);
  const opt = (f: string) => {
    const i = argv.indexOf(f);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  let channels = loadChannels();
  const only = opt("--channels");
  if (only) channels = channels.filter((c) => only.split(",").includes(c.username));
  log(`pipeline start: ${channels.length} channels, backfill ${BACKFILL_DAYS}d, methodology v${METHODOLOGY_VERSION}`);

  // --telegram-only a,b: read Telegram for these channels only, but score and publish everything (used by Check a channel).
  // --telegram-new: read Telegram only for channels that have never been read (new community submissions).
  const tgOnly = opt("--telegram-only")?.split(",").map((x) => x.toLowerCase());
  const tgTargets = flag("--telegram-new")
    ? channels.filter((c) => !fs.existsSync(tgFile(c.username)))
    : tgOnly
      ? channels.filter((c) => tgOnly.includes(c.username.toLowerCase()))
      : channels;
  if (flag("--telegram-new")) log(`telegram-new: ${tgTargets.map((c) => c.username).join(", ") || "nothing new"}`);
  if (!flag("--skip-telegram")) await stepTelegram(tgTargets, now);

  const messages = loadMessages(channels).filter((m) => m.ts >= now - (BACKFILL_DAYS + 8) * DAY);
  const results = new Map<string, CallResult>();
  const tokens = new Map<string, TokenStore>();

  if (!flag("--skip-market")) {
    await detectPlan();
    // Resolve every address seen (mints and pool addresses).
    const seen = new Set<string>();
    for (const m of messages) for (const a of extractMints(m.text)) seen.add(a);
    log(`resolving ${seen.size} addresses on CoinGecko (${currentPlan()})`);
    let i = 0;
    for (const a of seen) {
      tokens.set(a, await resolveAddress(a, now));
      if (++i % 100 === 0) log(`  resolved ${i}/${seen.size}`);
    }
  } else {
    for (const m of messages) for (const a of extractMints(m.text)) {
      const t = readJson<TokenStore | null>(tokenFile(a), null);
      if (t) tokens.set(a, t);
    }
  }

  const resolve = (a: string) => tokens.get(a)?.mint ?? null;
  const calls = capCalls(detectCalls(messages, resolve), now);
  log(`${calls.length} calls after cap (${MAX_CALLS_PER_CHANNEL}/channel)`);

  let n = 0;
  for (const call of calls) {
    const token = tokens.get(call.mint) ?? readJson<TokenStore | null>(tokenFile(call.mint), null);
    let market: MarketStore | null = null;
    if (token?.kind === "token") {
      market = flag("--skip-market")
        ? readJson<MarketStore | null>(marketFile(call.id), null)
        : await fetchMarket(call, (await tokenFor(call.mint, now)) ?? token, now).catch((e: Error) => {
            // One slow or failing CoinGecko request must not throw away the whole run: keep what we stored last time.
            log(`  market fetch failed for ${call.id}, keeping stored data: ${e.message.slice(0, 160)}`);
            return readJson<MarketStore | null>(marketFile(call.id), null);
          });
    }
    const r = scoreCall(
      call,
      market && market.pool
        ? {
            pool: market.pool,
            minute: market.minute,
            hour: market.hour,
            minuteAt: market.minuteAt,
            liquidityUsd: market.liquidityUsd ?? undefined,
            source: market.source,
          }
        : null,
      now,
    );
    results.set(call.id, r);
    if (++n % 50 === 0) log(`  scored ${n}/${calls.length} (api calls ${callsMade}, cache hits ${cacheHits})`);
  }

  if (!flag("--skip-market") && !flag("--skip-enrich"))
    await stepEnrich(calls, results, now, flag("--telegram-new") ? new Set(tgTargets.map((c) => c.username.toLowerCase())) : undefined);

  await buildPublic({
    now,
    channels,
    calls,
    results,
    plan: currentPlan(),
    backfillDays: BACKFILL_DAYS,
    maxCallsPerChannel: MAX_CALLS_PER_CHANNEL,
  });
  log(`done: ${calls.length} calls, api calls ${callsMade}, cache hits ${cacheHits}`);
}

if (require.main === module) {
  runPipeline().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
