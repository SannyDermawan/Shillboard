/** Copies the numbers, fonts and logo the video needs out of the repo, so nothing on screen is typed by hand. */
import fs from "node:fs";
import path from "node:path";

const video = path.resolve(import.meta.dirname, "..");
const root = path.resolve(video, "..");
const pub = path.join(video, "public");
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
for (const d of ["data", "fonts", "recordings", "voice"]) fs.mkdirSync(path.join(pub, d), { recursive: true });

const meta = json("data/public/meta.json");
const rows = json("data/public/leaderboard.json").rows;

// Hook cards: real tokens and real 24h returns, never tied to a channel name.
const clean = /^[A-Za-z0-9]{2,9}$/;
const skip = /puss|butt|fuck|shit|cum|dick|ass|nig|jew|porn|tit|rape|nazi|hitler|drug|epst|poop|jesus|peter|trem|clawd/i;
const seen = new Set<string>();
const pool: { symbol: string; mint: string; r24h: number }[] = [];
for (const f of fs.readdirSync(path.join(root, "data/public/callers")).sort()) {
  for (const c of json(`data/public/callers/${f}`).calls) {
    if (c.r24h == null || !c.symbol || !clean.test(c.symbol) || skip.test(c.symbol) || seen.has(c.symbol.toLowerCase())) continue;
    seen.add(c.symbol.toLowerCase());
    pool.push({ symbol: c.symbol, mint: c.mint, r24h: c.r24h });
  }
}
// Stable pseudo-random order, so every build shows the same cards.
const h = (s: string) => [...s].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) >>> 0, 7);
pool.sort((a, b) => h(a.mint) - h(b.mint));
const losers = pool.filter((c) => c.r24h < -25).slice(0, 18);
const winners = pool.filter((c) => c.r24h > 60 && c.r24h < 900).slice(0, 4);

// What was recorded and which voice clips exist, so the composition can place them.
const clips: Record<string, unknown> = {};
for (const f of fs.readdirSync(path.join(pub, "recordings"))) if (f.endsWith(".json")) clips[f.slice(0, -5)] = json(`video/public/recordings/${f}`);
const voice = fs.readdirSync(path.join(pub, "voice")).filter((f) => /^line-\d+\.mp3$/.test(f)).sort();

fs.writeFileSync(path.join(video, "src/generated.json"), JSON.stringify({
  clips, voice, voiceCredit: voice.length ? "Voice by ElevenLabs" : "", music: fs.existsSync(path.join(video, "assets/music.mp3")),
  calls: meta.calls, scored: meta.scoredCalls, channels: meta.channels, pctDead: meta.pctDeadAll, medianR24h: meta.medianR24hAll,
  generatedAt: meta.generatedAt, top: rows.filter((r: any) => r.rank).slice(0, 3).map((r: any) => ({ channel: r.channel, title: r.title, grade: r.stats30.grade, score: r.stats30.score })),
  winners, losers,
}, null, 1));

const g = path.join(video, "node_modules/geist/dist/fonts");
fs.copyFileSync(path.join(g, "geist-sans/Geist-Variable.woff2"), path.join(pub, "fonts/Geist.woff2"));
fs.copyFileSync(path.join(g, "geist-mono/GeistMono-Variable.woff2"), path.join(pub, "fonts/GeistMono.woff2"));
fs.copyFileSync(path.join(root, "src/app/icon.svg"), path.join(pub, "icon.svg"));
if (fs.existsSync(path.join(video, "assets/music.mp3"))) fs.copyFileSync(path.join(video, "assets/music.mp3"), path.join(pub, "music.mp3"));
console.log(`data: ${meta.calls} calls, ${meta.channels} channels, ${winners.length}+${losers.length} cards`);
