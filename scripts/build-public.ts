import { cleanName, maskSignature } from "../src/lib/format";
import fs from "node:fs";
import path from "node:path";
import { merkle } from "../src/lib/merkle";
import type { CallFile, CallerFile, CallerRow, Leaderboard, Meta, PublicCall, Snapshot } from "../src/lib/public-types";
import {
  DAY,
  METHODOLOGY_VERSION,
  computeCallerStats,
  follow100,
  median,
  round,
  type Call,
  type CallResult,
} from "../src/lib/scoring";
import { safeId, slug, tgFile, tokenFile, marketFile, type ChannelInfo, type ChannelStore, type MarketStore, type TokenStore } from "./lib/stores";
import { DATA, log, readJson, writeJson } from "./lib/util";
import { flowFile, holdersAround, holdersFile } from "./lib/enrich";
import type { CallFlow } from "../src/lib/public-types";

const PUB = path.join(DATA, "public");
const r4 = (x: number | null | undefined) => (x === null || x === undefined || !Number.isFinite(x) ? null : round(x, 4));

export function toPublicCall(
  call: Call,
  r: CallResult,
  token: TokenStore | null,
  m: MarketStore | null,
  extra: { author?: string | null; flow?: CallFlow | null; holders?: [number, number][] | null } = {},
): PublicCall {
  const liqKind = m?.liquidityKind ?? null;
  const liq = m?.liquidityUsd ?? null;
  return {
    id: call.id,
    slug: safeId(call.id),
    channel: call.channel,
    messageId: call.messageId,
    ts: call.ts,
    url: call.url,
    excerpt: call.excerpt,
    mint: call.mint,
    symbol: token?.meta?.symbol ? cleanName(token.meta.symbol) : null,
    name: token?.meta?.name ? cleanName(token.meta.name) : null,
    image: token?.meta?.imageUrl ?? null,
    status: r.status,
    pool: r.pool ?? null,
    p0: r.p0 ?? null,
    p0Ts: r.p0Ts ?? null,
    r1h: r4(r.r1h),
    r24h: r4(r.r24h),
    r7d: r4(r.r7d),
    peak7d: r4(r.peak7d),
    dead: r.dead,
    deadReason: r.deadReason ?? null,
    liquidityUsd: liq === null ? null : Math.round(liq),
    liquidityKind: liqKind,
    follow100: r.r24h !== null && liqKind === "at_call" && liq ? r4(follow100(r.r24h, liq)) : null,
    author: extra.author ? cleanName(extra.author) : null,
    flow: r.status === "scored" ? (extra.flow ?? null) : null,
    holders: extra.holders?.length ? holdersAround(extra.holders, call.ts) : null,
  };
}

function rmrf(dir: string) {
  fs.rmSync(dir, { recursive: true, force: true });
}

export async function buildPublic(opts: {
  now: number;
  channels: ChannelInfo[];
  calls: Call[];
  results: Map<string, CallResult>;
  plan: "pro" | "demo" | "none";
  backfillDays: number;
  maxCallsPerChannel: number;
}) {
  const { now, channels, calls, results } = opts;
  const tokenCache = new Map<string, TokenStore | null>();
  const token = (mint: string) => {
    if (!tokenCache.has(mint)) tokenCache.set(mint, readJson<TokenStore | null>(tokenFile(mint), null));
    return tokenCache.get(mint)!;
  };

  // Post signatures, by channel and message id.
  const authors = new Map<string, string>();
  for (const info of channels) {
    const st = readJson<ChannelStore | null>(tgFile(info.username), null);
    for (const msg of st?.messages ?? []) if (msg.author) authors.set(`${slug(info.username)}/${msg.messageId}`, maskSignature(msg.author));
  }
  const holdersCache = new Map<string, [number, number][] | null>();
  const holdersOf = (mint: string) => {
    if (!holdersCache.has(mint)) holdersCache.set(mint, readJson<{ points: [number, number][] } | null>(holdersFile(mint), null)?.points ?? null);
    return holdersCache.get(mint)!;
  };

  const pubCalls = new Map<string, PublicCall>();
  const markets = new Map<string, MarketStore | null>();
  for (const c of calls) {
    const r = results.get(c.id);
    if (!r) continue;
    const m = readJson<MarketStore | null>(marketFile(c.id), null);
    markets.set(c.id, m);
    pubCalls.set(
      c.id,
      toPublicCall(c, r, token(c.mint), m, {
        author: authors.get(`${c.channel}/${c.messageId}`) ?? null,
        flow: readJson<CallFlow | null>(flowFile(safeId(c.id)), null),
        holders: holdersOf(c.mint),
      }),
    );
  }

  const stats30 = computeCallerStats(calls, results, now, 30 * DAY);
  const byCh = new Map<string, PublicCall[]>();
  for (const pc of pubCalls.values()) (byCh.get(pc.channel) ?? byCh.set(pc.channel, []).get(pc.channel)!).push(pc);

  const rows: CallerRow[] = [];
  for (const info of channels) {
    const ch = slug(info.username);
    const list = (byCh.get(ch) ?? []).sort((a, b) => b.ts - a.ts);
    const s30 = stats30.find((s) => s.channel === ch) ?? {
      channel: ch, windowStart: now - 30 * DAY, windowEnd: now, totalCalls: 0, scoredCalls: 0, noDataCalls: 0,
      medianR24h: null, medianR1h: null, pctPositive7d: null, pctDead: null, medianPercentile: null, score: null, grade: null, eligible: false,
    };
    const recent = list.filter((c) => c.ts >= now - 7 * DAY);
    const r24recent = recent.map((c) => c.r24h).filter((v): v is number => v !== null);
    const scored = list.filter((c) => c.status === "scored");
    const spark = scored.filter((c) => c.r24h !== null).slice(0, 20).reverse().map((c) => c.r24h as number);
    const bestC = scored.filter((c) => c.peak7d !== null && c.ts >= now - 30 * DAY).sort((a, b) => (b.peak7d as number) - (a.peak7d as number))[0];
    const worstC = scored.filter((c) => c.r7d !== null && c.ts >= now - 30 * DAY).sort((a, b) => (a.r7d as number) - (b.r7d as number))[0];
    const store = readJson<ChannelStore | null>(tgFile(info.username), null);
    const last30 = scored.filter((c) => c.ts >= now - 30 * DAY);
    const withFlow = last30.filter((c) => c.flow && c.flow.trades > 0);
    const lifts = withFlow.filter((c) => c.flow!.preBuyUsd > 0).map((c) => c.flow!.postBuyUsd / c.flow!.preBuyUsd);
    const withHolders = last30.filter((c) => c.holders?.growth7dPct != null);
    rows.push({
      rank: null,
      channel: ch,
      username: info.username,
      title: info.title || store?.title || info.username,
      subscribers: info.subscribers ?? store?.subscribers ?? null,
      region: info.region,
      language: info.language,
      stats30: {
        ...s30,
        medianR24h: r4(s30.medianR24h),
        medianR1h: r4(s30.medianR1h),
        pctPositive7d: r4(s30.pctPositive7d),
        pctDead: r4(s30.pctDead),
        medianPercentile: r4(s30.medianPercentile),
        score: r4(s30.score),
      },
      stats7: {
        calls: recent.length,
        scored: recent.filter((c) => c.status === "scored").length,
        medianR24h: r4(median(r24recent)),
        hitRate24h: r24recent.length ? r4((100 * r24recent.filter((v) => v > 0).length) / r24recent.length) : null,
      },
      spark,
      best: bestC ? { callSlug: bestC.slug, symbol: bestC.symbol, peak7d: bestC.peak7d as number } : null,
      worst: worstC ? { callSlug: worstC.slug, symbol: worstC.symbol, r7d: worstC.r7d as number } : null,
      lastCallTs: list[0]?.ts ?? null,
      totalTracked: list.length,
      previewDisabled: store?.previewDisabled ?? false,
      group: info.group ?? "curated",
      insights: {
        medianPostBuyUsd: withFlow.length ? Math.round(median(withFlow.map((c) => c.flow!.postBuyUsd)) as number) : null,
        medianBuyLift: lifts.length ? r4(median(lifts)) : null,
        medianHolderGrowth7d: withHolders.length ? r4(median(withHolders.map((c) => c.holders!.growth7dPct as number))) : null,
        flowCalls: withFlow.length,
        holderCalls: withHolders.length,
      },
    });
  }
  rows.sort(
    (a, b) =>
      (b.stats30.score ?? -1) - (a.stats30.score ?? -1) ||
      b.stats30.scoredCalls - a.stats30.scoredCalls ||
      a.channel.localeCompare(b.channel),
  );
  let rank = 0;
  // Community-suggested channels get a grade but no rank, so they never move the curated board.
  for (const r of rows) r.rank = r.stats30.grade && r.group !== "community" ? ++rank : null;

  // --- write ---
  rmrf(path.join(PUB, "callers"));
  rmrf(path.join(PUB, "calls"));
  const generatedAt = new Date(now * 1000).toISOString();
  const all = [...pubCalls.values()];
  const scoredAll = all.filter((c) => c.status === "scored");
  const deadKnown = scoredAll.filter((c) => c.dead !== null);
  const meta: Meta = {
    generatedAt,
    generatedAtTs: now,
    methodologyVersion: METHODOLOGY_VERSION,
    dataPlan: opts.plan,
    channels: channels.length,
    calls: all.length,
    scoredCalls: scoredAll.length,
    deadCalls: deadKnown.filter((c) => c.dead).length,
    noDataCalls: all.filter((c) => c.status === "no_data" || c.status === "no_pool").length,
    pendingCalls: all.filter((c) => c.status === "pending").length,
    tokens: new Set(all.map((c) => c.mint)).size,
    backfillDays: opts.backfillDays,
    maxCallsPerChannel: opts.maxCallsPerChannel,
    medianR24hAll: r4(median(scoredAll.map((c) => c.r24h).filter((v): v is number => v !== null))),
    pctDeadAll: deadKnown.length ? r4((100 * deadKnown.filter((c) => c.dead).length) / deadKnown.length) : null,
  };
  writeJson(path.join(PUB, "meta.json"), meta, true);
  writeJson(path.join(PUB, "leaderboard.json"), { generatedAt, rows } satisfies Leaderboard);

  const titleOf = new Map(rows.map((r) => [r.channel, r.title]));
  const byMint = new Map<string, PublicCall[]>();
  for (const c of all) (byMint.get(c.mint) ?? byMint.set(c.mint, []).get(c.mint)!).push(c);

  for (const row of rows) {
    const list = (byCh.get(row.channel) ?? []).sort((a, b) => b.ts - a.ts);
    writeJson(path.join(PUB, "callers", `${row.channel}.json`), { row, calls: list } satisfies CallerFile);
  }
  for (const c of all) {
    const m = markets.get(c.id) ?? null;
    const others = (byMint.get(c.mint) ?? [])
      .filter((o) => o.channel !== c.channel && Math.abs(o.ts - c.ts) <= 7 * DAY)
      .sort((a, b) => a.ts - b.ts)
      .map((o) => ({ channel: o.channel, ts: o.ts, callSlug: o.slug }));
    const file: CallFile = {
      call: c,
      callerTitle: titleOf.get(c.channel) ?? c.channel,
      hour: (m?.hour ?? []).map((k) => [k[0], k[1], k[2], k[3], k[4], Math.round(k[5])]),
      minute: (m?.minute ?? []).map((k) => [k[0], k[4]]),
      source: dedupeSources(m?.source ?? []),
      alsoCalledBy: others,
    };
    writeJson(path.join(PUB, "calls", `${c.slug}.json`), file);
  }

  // Merkle snapshot of the graded leaderboard; scripts/publish-snapshot.ts writes the root on devnet.
  const graded = rows.filter((r) => r.stats30.grade);
  const leaves = graded.map((r) => ({
    channel: r.channel,
    grade: r.stats30.grade,
    score: r.stats30.score,
    scoredCalls: r.stats30.scoredCalls,
    medianR24h: r.stats30.medianR24h,
    pctPositive7d: r.stats30.pctPositive7d,
    pctDead: r.stats30.pctDead,
  }));
  const { root, levels } = await merkle(leaves);
  const { leafString } = await import("../src/lib/merkle");
  const sorted = [...leaves].sort((a, b) => a.channel.localeCompare(b.channel));
  const snapFile = path.join(PUB, "snapshot.json");
  const prev = readJson<Snapshot | null>(snapFile, null);
  const snapshot: Snapshot = {
    generatedAt,
    methodologyVersion: METHODOLOGY_VERSION,
    root,
    leaves: sorted.map((l, i) => ({ channel: l.channel, leaf: leafString(l), hash: levels[0][i] })),
    memo: prev && prev.root === root ? prev.memo : null,
  };
  writeJson(snapFile, snapshot, true);
  log(`public: ${rows.length} callers (${graded.length} graded), ${all.length} calls, root ${root.slice(0, 12)}…`);
}

function dedupeSources(src: MarketStore["source"]) {
  const seen = new Map<string, string>();
  for (const s of src) seen.set(s.endpoint, s.fetchedAt);
  return [...seen].map(([endpoint, fetchedAt]) => ({ endpoint, fetchedAt }));
}
