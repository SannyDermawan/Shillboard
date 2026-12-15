/** Records the real site, one clip per scene, on a fixed schedule. Usage: tsx scripts/record.ts [scene ...] */
import { chromium, type Locator, type Page } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { ffmpeg } from "./ffmpeg";

const BASE = process.env.SITE_URL ?? "https://shillboard-drab.vercel.app";
const OUT = path.resolve(import.meta.dirname, "../public/recordings");
const root = path.resolve(import.meta.dirname, "../..");
// A 1440x810 page at 1.3333x fills 1920x1080 exactly and keeps the site's text readable in the video.
const VW = 1440, VH = 810, K = 1920 / VW, FPS = 30;
fs.mkdirSync(OUT, { recursive: true });

const lb = JSON.parse(fs.readFileSync(path.join(root, "data/public/leaderboard.json"), "utf8")).rows.filter((r: any) => r.rank);
const top = lb[0];
const calls = JSON.parse(fs.readFileSync(path.join(root, `data/public/callers/${top.channel}.json`), "utf8")).calls;
// Demo call: a finished week with trade flow, up after a day and down after a week, so the chart shows why checkpoints matter.
const demo = calls.filter((c: any) => c.r7d != null && c.flow && c.holders && c.r24h > 20 && c.r7d < 0 && /^[A-Za-z]+$/.test(c.symbol)).sort((a: any, b: any) => b.ts - a.ts)[0];

type Box = { x: number; y: number; width: number; height: number };
interface Ctx {
  p: Page;
  at(t: number): Promise<void>;
  mark(name: string | null, ...l: Locator[]): Promise<void>;
  move(l: Locator, ms?: number, fx?: number, fy?: number): Promise<void>;
  click(l: Locator): Promise<void>;
  scroll(l: Locator | number, ms?: number, offset?: number): Promise<void>;
}
interface Clip { url: string; dur: number; pre?(p: Page): Promise<void>; run(c: Ctx): Promise<void> }

const card = (p: Page, text: string | RegExp) => p.locator("main div.rounded-lg, main div.rounded-xl, main figure, main div.rounded-md").filter({ hasText: text }).last();

const CLIPS: Record<string, Clip> = {
  landing: {
    url: "/", dur: 15,
    async run({ p, at, mark, move, click, scroll }) {
      const input = p.locator("#lookup #caller-search, #caller-search").first();
      const box = input.locator("xpath=ancestor::div[contains(@class,'rounded-xl')][1]");
      await at(2.2); await scroll(box, 1400, 150);
      await at(3.8); await move(input, 800, 0.3);
      await at(4.4); await mark("search", box);
      await at(4.8); await click(input);
      await at(5.3); await p.keyboard.type(top.username.slice(0, 8), { delay: 130 });
      await at(8.2); await move(box.locator("li button").first(), 900, 0.55);
      await at(13.6); await mark(null);
    },
  },
  leaderboard: {
    url: "/leaderboard", dur: 20,
    async run({ p, at, mark, move, click, scroll }) {
      const podium = p.getByLabel("Top three channels");
      await at(1); await mark("podium", podium);
      await at(5.6); await mark(null);
      await at(5.9); await scroll(p.getByLabel("Filter by grade"), 1300, 90);
      const died = p.getByRole("button", { name: /^Died/ }).first();
      await at(7.4); await move(died, 900);
      await at(8.4); await click(died);
      const table = p.locator("main").getByText("Last 20 calls").locator("xpath=ancestor::div[contains(@class,'rounded')][1]");
      await at(9); await mark("sorted", table);
      const c = p.getByRole("button", { name: /^Grade C/ });
      await at(12.2); await move(c, 900);
      await at(13.2); await click(c);
      await at(14); await mark("filtered", table);
      const all = p.getByLabel("Filter by grade").getByRole("button").first();
      await at(16.3); await move(all, 800);
      await at(17); await mark(null); await click(all);
    },
  },
  caller: {
    url: `/caller/${top.channel}`, dur: 35,
    async run({ p, at, mark, move, scroll }) {
      const words = p.getByText("In plain words").locator("xpath=ancestor::*[contains(@class,'rounded')][1]");
      const grade = p.getByText("30-day grade", { exact: true }).locator("xpath=ancestor::div[contains(@class,'rounded-xl')][1]");
      const tiles = grade.locator("div.grid").first();
      await at(1.2); await mark("words", words);
      await at(6); await mark("grade", grade);
      await at(9.6); await mark("tiles", tiles);
      await at(10); await move(tiles.locator("> *").nth(0), 800, 0.5, 0.75);
      await at(11.8); await move(tiles.locator("> *").nth(1), 700, 0.5, 0.75);
      await at(13.4); await move(tiles.locator("> *").nth(2), 700, 0.5, 0.75);
      await at(15); await mark(null);
      const outcome = p.getByRole("heading", { name: /Outcome of calls/ }).locator("xpath=..");
      await at(15.2); await scroll(outcome, 1400, 250);
      await at(16.9); await mark("outcome", outcome);
      await at(20.6); await mark(null);
      const hist = p.getByRole("tab", { name: "Returns" }).locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
      await at(20.8); await scroll(hist, 1200, 170);
      await at(22.2); await mark("histogram", hist);
      await at(26); await mark(null);
      const table = p.locator("main section").last();
      await at(26.2); await scroll(table, 1300, 90);
      await at(27.8); await mark("calls", table);
      await at(29); await move(p.locator("main section").last().getByText(/^\$/).nth(3), 900);
      await at(33.4); await mark(null);
    },
  },
  call: {
    url: `/call/${demo.slug}`, dur: 18,
    async run({ p, at, mark, move, click, scroll }) {
      const chart = p.locator("main svg").filter({ has: p.locator("path") }).locator("xpath=ancestor::div[contains(@class,'rounded')][1]").first();
      const side = p.locator("aside").last();
      const cps = side.locator("div.grid-cols-3").first();
      await at(0.8); await mark("chart", p.locator("main div.min-w-0 > div.rounded-lg, main div.min-w-0 > div.rounded-xl").first().or(chart).first());
      await at(5); await mark("checkpoints", cps);
      await at(8); await mark(null);
      const msg = p.locator("figure").first();
      await at(8.2); await scroll(msg, 1300, 200);
      await at(9.7); await mark("message", msg);
      await at(12.7); await mark(null);
      const src = side.locator("details");
      await at(12.8); await scroll(src, 900, 420);
      await at(13.5); await move(src.locator("summary"), 600, 0.3);
      await at(14.2); await click(src.locator("summary"));
      await at(14.6); await mark("sources", src);
    },
  },
  compare: {
    url: `/compare?c=${lb.slice(0, 3).map((r: any) => r.channel).join(",")}`, dur: 14,
    async run({ p, at, mark, scroll }) {
      const table = p.locator("main table").first();
      await at(1.2); await scroll(table, 1300, 110);
      await at(2.8); await mark("heads", table.locator("thead"));
      await at(6); await mark("rows", table.locator("tbody tr").nth(0), table.locator("tbody tr").nth(5));
      await at(12.6); await mark(null);
    },
  },
  check: {
    url: "/check", dur: 9,
    async run({ p, at, mark, move, click }) {
      const input = p.locator("#tg");
      const form = input.locator("xpath=ancestor::form[1]");
      await at(0.8); await mark("form", form);
      await at(1); await move(input, 800, 0.8);
      await at(1.9); await click(input);
      // Typed only. The form is never submitted: no Enter, no button press.
      await at(2.3); await p.keyboard.type(`https://t.me/examplecalls`, { delay: 85 });
      await at(8.6); await mark(null);
    },
  },
  status: {
    url: "/check/livetest01", dur: 9,
    pre: async (p) => { await p.getByText("Grade ready").waitFor({ timeout: 30000 }); },
    async run({ p, at, mark }) {
      const ready = p.getByText("Request received", { exact: true }).locator("xpath=ancestor::ol[1]");
      await at(1); await mark("steps", ready.or(p.getByText("Grade ready", { exact: true }).locator("xpath=ancestor::ul[1]")).first());
      await at(4.4); await mark("result", p.getByRole("link", { name: /Open the full report/ }).locator("xpath=ancestor::div[contains(@class,'rounded')][1]"));
      await at(8); await mark(null);
    },
  },
  verify: {
    url: "/verify", dur: 15,
    async run({ p, at, mark, move, click, scroll }) {
      const tx = p.getByText("Solana transaction", { exact: true }).locator("xpath=ancestor::div[contains(@class,'rounded')][1]");
      await at(0.3); await scroll(tx, 1000, 260);
      await at(1.4); await mark("transaction", tx);
      await at(4.6); await mark(null);
      const btn = p.getByRole("button", { name: /Recompute/ });
      await at(4.7); await scroll(btn, 1100, 130);
      await at(5.7); await move(btn, 600);
      await at(6.4); await click(btn);
      const rootCard = p.getByText("Published root", { exact: true }).locator("xpath=..");
      await at(7.1); await mark("leaves", btn.or(p.getByRole("button", { name: /Hashing|Run again/ })).first().locator("xpath=ancestor::div[contains(@class,'rounded-xl')][1]"));
      await at(9.6); await mark("match", rootCard);
      await at(14); await mark(null);
    },
  },
  api: {
    url: "/api-docs", dur: 6,
    async run({ at, scroll }) { await at(1.2); await scroll(300, 3400); },
  },
};

const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const cursorJs = `(() => {
  const d = document.createElement('div');
  d.id = '__cur';
  d.style.cssText = 'position:fixed;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;border:1px solid #0a0a0a;box-shadow:0 2px 10px #000a;z-index:2147483647;pointer-events:none;opacity:0;transition:opacity .3s;box-sizing:border-box';
  document.documentElement.appendChild(d);
  const s = window.__c = { x: 720, y: 700 };
  const put = () => { d.style.transform = 'translate(' + s.x + 'px,' + s.y + 'px)'; };
  put();
  window.__move = (x, y, ms) => new Promise(r => {
    d.style.opacity = 1; const x0 = s.x, y0 = s.y, t0 = performance.now();
    const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); const e = k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k+2, 3)/2;
      s.x = x0 + (x - x0) * e; s.y = y0 + (y - y0) * e - Math.sin(Math.PI * e) * Math.min(40, Math.abs(x - x0) * .08); put(); k < 1 ? requestAnimationFrame(f) : r(); };
    requestAnimationFrame(f);
  });
  window.__ring = () => { const o = document.createElement('div');
    o.style.cssText = 'position:fixed;left:' + s.x + 'px;top:' + s.y + 'px;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2px solid #fff;z-index:2147483646;pointer-events:none;box-sizing:border-box';
    document.documentElement.appendChild(o);
    o.animate([{ transform: 'scale(.3)', opacity: .8 }, { transform: 'scale(1)', opacity: 0 }], { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => o.remove(); };
  window.__scroll = (y, ms) => new Promise(r => { const y0 = scrollY, t0 = performance.now(); y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
    const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); const e = k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k+2, 3)/2;
      window.scrollTo({ top: y0 + (y - y0) * e, behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : r(); };
    requestAnimationFrame(f); });
})()`;

async function record(name: string, clip: Clip) {
  const browser = await chromium.launch({ args: ["--hide-scrollbars"] });
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: K, colorScheme: "dark", reducedMotion: "no-preference" });
  const p = await ctx.newPage();
  p.setDefaultTimeout(8000);
  // Safety net: nothing on the site may be submitted while recording.
  await ctx.route("**/*", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
  for (let i = 0; ; i++) {
    try {
      const res = await p.goto(BASE + clip.url, { waitUntil: "networkidle", timeout: 60000 });
      if (!res?.ok()) throw new Error(`HTTP ${res?.status()}`);
      break;
    } catch (e) { if (i >= 6) throw e; console.log(`  retry ${name}: ${(e as Error).message.split("\n")[0]}`); await p.waitForTimeout(2000); }
  }
  await p.evaluate(() => document.fonts.ready);
  await clip.pre?.(p);
  // Load lazy images further down before the camera gets there.
  await p.evaluate(async () => { for (const i of Array.from(document.images)) { i.loading = "eager"; } await new Promise((r) => setTimeout(r, 1500)); });
  await p.evaluate(cursorJs);
  await p.waitForTimeout(1000);

  const cdp = await ctx.newCDPSession(p);
  const frames: { t: number; data: Buffer }[] = [];
  cdp.on("Page.screencastFrame", (f) => {
    frames.push({ t: f.metadata.timestamp!, data: Buffer.from(f.data, "base64") });
    void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 94, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  await p.waitForTimeout(500);
  const t0 = Date.now() / 1000;
  const marks: { name: string | null; t: number; box: Box | null }[] = [];
  const bbox = async (l: Locator) => { const b = await l.boundingBox(); if (!b) throw new Error(`${name}: no box for ${l}`); return b; };
  const c: Ctx = {
    p,
    async at(t) { const w = t0 + t - Date.now() / 1000; if (w > 0) await p.waitForTimeout(w * 1000); else if (w < -0.25) console.log(`  ${name}: ${(-w).toFixed(2)}s late at ${t}`); },
    async mark(n, ...ls) {
      let box: Box | null = null;
      if (n) {
        const bs = await Promise.all(ls.map(bbox));
        const x0 = Math.max(0, Math.min(...bs.map((b) => b.x))), y0 = Math.max(0, Math.min(...bs.map((b) => b.y)));
        const x1 = Math.min(VW, Math.max(...bs.map((b) => b.x + b.width))), y1 = Math.min(VH, Math.max(...bs.map((b) => b.y + b.height)));
        box = { x: x0 * K, y: y0 * K, width: (x1 - x0) * K, height: (y1 - y0) * K };
      }
      marks.push({ name: n, t: +(Date.now() / 1000 - t0).toFixed(3), box });
    },
    async move(l, ms = 800, fx = 0.5, fy = 0.5) {
      const b = await bbox(l); const x = b.x + b.width * fx, y = b.y + b.height * fy;
      await p.evaluate(([x, y, ms]) => (window as any).__move(x, y, ms), [x, y, ms]);
      await p.mouse.move(x, y);
    },
    async click(l) { await p.evaluate(() => (window as any).__ring()); await p.mouse.down(); await p.mouse.up(); },
    async scroll(l, ms = 1200, offset = 120) {
      const y = typeof l === "number" ? l : (await bbox(l)).y + (await p.evaluate(() => scrollY)) - offset;
      await p.evaluate(([y, ms]) => (window as any).__scroll(y, ms), [y, ms]);
    },
  };
  await clip.run(c);
  await c.at(clip.dur + 0.8);
  await cdp.send("Page.stopScreencast");
  await browser.close();

  const file = path.join(OUT, `${name}.mp4`);
  const ff = spawn(ffmpeg, ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", "-vf", "scale=1920:1080:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-g", "15", file], { stdio: ["pipe", "inherit", "inherit"] });
  let j = 0;
  const n = Math.round((clip.dur + 0.7) * FPS);
  for (let i = 0; i < n; i++) {
    while (j + 1 < frames.length && frames[j + 1].t <= t0 + i / FPS) j++;
    if (!ff.stdin.write(frames[j].data)) await once(ff.stdin, "drain");
  }
  ff.stdin.end();
  const [code] = await once(ff, "close");
  if (code) throw new Error(`ffmpeg ${code}`);
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify({ url: clip.url, dur: clip.dur, marks }, null, 1));
  console.log(`${name}: ${frames.length} captured frames, ${marks.length} marks`);
}

const only = process.argv.slice(2);
for (const [name, clip] of Object.entries(CLIPS)) if (!only.length || only.includes(name)) await record(name, clip);
