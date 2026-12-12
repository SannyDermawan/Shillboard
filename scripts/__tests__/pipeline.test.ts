/**
 * End-to-end test of the pipeline against a fake Telegram + GeckoTerminal.
 * No network: global fetch is stubbed. Data goes to a temp directory.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import bs58 from "bs58";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const DAY = 86400;
const NOW = Math.floor(Date.UTC(2026, 11, 12, 12, 0, 0) / 1000);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shillboard-"));

function mint(seed: number) {
  const b = new Uint8Array(32);
  for (let i = 0; i < 32; i++) b[i] = (seed * 31 + i * 7 + 13) % 256;
  return bs58.encode(b);
}

interface Tok { mint: string; ts: number; up: boolean }
const toks: Tok[] = [];
const msgs: Record<string, { id: number; ts: number; html: string }[]> = { goodcalls: [], badcalls: [] };
for (let i = 0; i < 24; i++) {
  const ts = NOW - (28 - i * 0.8) * DAY + 37; // 28d..~9.6d ago, not on a minute boundary
  const tg = { mint: mint(i + 1), ts: Math.floor(ts), up: true };
  toks.push(tg);
  msgs.goodcalls.push({ id: 100 + i, ts: tg.ts, html: `New gem 🚀<br/><code>${tg.mint}</code>` });
  const tb = { mint: mint(i + 101), ts: Math.floor(ts) + 300, up: false };
  toks.push(tb);
  msgs.badcalls.push({ id: 500 + i, ts: tb.ts, html: `Aping now: <a href="https://pump.fun/coin/${tb.mint}">chart</a>` });
}
// Noise: ticker only, and a duplicate of the first good call one day later.
msgs.goodcalls.push({ id: 90, ts: NOW - 29 * DAY, html: "$BONK looking strong" });
msgs.goodcalls.push({ id: 200, ts: toks[0].ts + DAY, html: `Still holding ${toks[0].mint}` });

const byMint = new Map(toks.map((t) => [t.mint, t]));
const price = (t: Tok, at: number) => {
  if (at <= t.ts) return 1;
  const f = Math.min(at - t.ts, 8 * DAY) / (7 * DAY);
  return t.up ? 1 + 0.5 * f : Math.max(0.01, 1 - 0.95 * f);
};

function tgHtml(ch: string) {
  const items = msgs[ch]
    .map(
      (m) => `<div class="tgme_widget_message_wrap"><div class="tgme_widget_message" data-post="${ch}/${m.id}">
      <div class="tgme_widget_message_text js-message_text">${m.html}</div>
      <a class="tgme_widget_message_date" href="https://t.me/${ch}/${m.id}"><time datetime="${new Date(m.ts * 1000).toISOString()}">x</time></a>
      </div></div>`,
    )
    .join("\n");
  return `<html><body><section class="tgme_channel_history js-message_history">${items}</section></body></html>`;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

async function fakeFetch(input: string | URL | Request) {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  if (url.host === "t.me") {
    const ch = url.pathname.split("/")[2];
    if (url.searchParams.get("before")) return new Response("<html><section class='tgme_channel_history'></section></html>");
    return new Response(tgHtml(ch));
  }
  const p = url.pathname.replace(/^\/api\/v2/, "");
  let m = p.match(/^\/networks\/solana\/tokens\/([^/]+)\/pools$/);
  if (m) {
    const t = byMint.get(m[1]);
    if (!t) return json({ data: [] });
    return json({
      data: [{
        attributes: { address: `P${m[1].slice(0, 30)}`, name: "TKN / SOL", reserve_in_usd: t.up ? "52000" : "3100", pool_created_at: null },
        relationships: { dex: { data: { id: "raydium" } }, base_token: { data: { id: `solana_${m[1]}` } } },
      }],
    });
  }
  m = p.match(/^\/networks\/solana\/tokens\/([^/]+)$/);
  if (m) return byMint.has(m[1]) ? json({ data: { attributes: { name: "Token", symbol: "TKN", image_url: "missing.png" } } }) : json({}, 404);
  m = p.match(/^\/networks\/solana\/pools\/P([^/]+)\/ohlcv\/(minute|hour)$/);
  if (m) {
    const t = toks.find((x) => x.mint.startsWith(m![1]))!;
    const step = m[2] === "minute" ? 60 : 3600;
    const before = Number(url.searchParams.get("before_timestamp"));
    const limit = Number(url.searchParams.get("limit"));
    const list: number[][] = [];
    for (let s = Math.floor(before / step) * step - step, k = 0; k < limit; s -= step, k++) {
      if (s + step > NOW) continue;
      const o = price(t, s), c = price(t, s + step);
      const vol = t.up ? (step === 60 ? 100 : 5000) : s > t.ts + 2 * DAY ? 0 : 900;
      list.push([s, o, Math.max(o, c) * 1.01, Math.min(o, c) * 0.99, c, vol]);
    }
    return json({ data: { attributes: { ohlcv_list: list } } });
  }
  if (/^\/networks\/solana\/pools\//.test(p)) return json({}, 404);
  return json({}, 404);
}

beforeAll(() => {
  process.env.SHILLBOARD_DATA_DIR = dir;
  process.env.TG_INTERVAL_MS = "0";
  process.env.CG_INTERVAL_MS = "0";
  delete process.env.COINGECKO_API_KEY;
  fs.writeFileSync(
    path.join(dir, "channels.json"),
    JSON.stringify([
      { username: "goodcalls", title: "Good Calls", subscribers: 1000, region: "global", language: "en" },
      { username: "badcalls", title: "Bad Calls", subscribers: 2000, region: "global", language: "en" },
    ]),
  );
  vi.stubGlobal("fetch", fakeFetch);
});
afterAll(() => {
  vi.unstubAllGlobals();
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("pipeline end to end (fake APIs)", () => {
  it("scrapes, scores, grades and writes public JSON", { timeout: 60_000 }, async () => {
    const { runPipeline } = await import("../pipeline");
    await runPipeline([], NOW);
    const pub = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, "public", f), "utf8"));
    const meta = pub("meta.json");
    expect(meta.calls).toBe(48); // ticker-only and the 1-day repeat are not calls
    expect(meta.scoredCalls).toBe(48);
    const lb = pub("leaderboard.json");
    const [first, second] = lb.rows;
    expect(first.channel).toBe("goodcalls");
    expect(first.stats30.grade).toMatch(/[AB]/);
    expect(first.stats30.pctDead).toBe(0);
    expect(second.channel).toBe("badcalls");
    expect(second.stats30.pctDead).toBe(100);
    expect(second.stats30.grade).toBe("F");
    // 24h return of a token rising 50% over 7 days, linear: about +7.1%
    expect(first.stats30.medianR24h).toBeGreaterThan(6.5);
    expect(first.stats30.medianR24h).toBeLessThan(7.5);
    const caller = pub("callers/goodcalls.json");
    expect(caller.calls).toHaveLength(24);
    const call = pub(`calls/${caller.calls[0].slug}.json`);
    expect(call.hour.length).toBeGreaterThan(150);
    expect(call.minute.length).toBeGreaterThan(50);
    const snap = pub("snapshot.json");
    expect(snap.root).toMatch(/^[0-9a-f]{64}$/);
    expect(snap.leaves).toHaveLength(2);
  });

  it("second run is served from cache for finished calls", { timeout: 60_000 }, async () => {
    const cg = await import("../lib/coingecko");
    const before = cg.callsMade;
    const { runPipeline } = await import("../pipeline");
    await runPipeline(["--skip-telegram"], NOW + 3600);
    // Only token-pool refreshes may hit the network; complete market windows are not re-fetched.
    expect(cg.callsMade - before).toBeLessThan(60);
  });
});
