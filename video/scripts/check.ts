/** Fails if the finished video breaks one of the rules in docs/video/PRD.md section 2. */
import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
import { CAPTIONS, TOTAL } from "../src/timeline";
import { ffmpeg, ffprobe } from "./ffmpeg";

const file = path.resolve(import.meta.dirname, "../out/shillboard-demo.mp4");
let bad = 0;
const ok = (name: string, pass: boolean, info = "") => { if (!pass) bad++; console.log(`${pass ? "ok  " : "FAIL"} ${name} ${info}`); };

const j = JSON.parse(execFileSync(ffprobe, ["-v", "error", "-show_format", "-show_streams", "-of", "json", file], { encoding: "utf8" }));
const v = j.streams.find((s: any) => s.codec_type === "video"), a = j.streams.find((s: any) => s.codec_type === "audio");
ok("duration <= 180 s", Number(j.format.duration) <= 180, `${j.format.duration} s, ${(j.format.size / 1e6).toFixed(1)} MB`);
ok("1920x1080 30 fps h264 yuv420p", v.width === 1920 && v.height === 1080 && v.r_frame_rate === "30/1" && v.codec_name === "h264" && v.pix_fmt === "yuv420p", `${v.profile} ${v.pix_fmt}, audio: ${a ? a.codec_name : "none"}`);

for (const [i, c] of CAPTIONS.entries()) {
  const lines = c.text.split("\n");
  const next = CAPTIONS[i + 1];
  if (c.to - c.from < 1.8 || lines.length > 2 || lines.some((l) => l.split(/\s+/).length > 9) || (next && next.from < c.to) || c.to > TOTAL) ok(`caption "${c.text}"`, false);
}
ok("captions: >= 1.8 s, <= 2 lines of 9 words, no overlap", true, `${CAPTIONS.length} captions`);

// Mean brightness of every frame: a flash is a jump of more than 10% of full scale between neighbours.
const W = 64, H = 36;
const raw = execFileSync(ffmpeg, ["-v", "error", "-i", file, "-vf", `scale=${W}:${H},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 28 });
const luma = Array.from({ length: raw.length / (W * H) }, (_, i) => raw.subarray(i * W * H, (i + 1) * W * H).reduce((x, y) => x + y, 0) / (W * H));
const jumps = luma.map((l, i) => (i && Math.abs(l - luma[i - 1]) > 25 ? i : -1)).filter((i) => i > 0);
const worst = Math.max(0, ...jumps.map((i) => jumps.filter((k) => k >= i && k < i + 30).length));
ok("no flashing (<= 3 big jumps in any second)", worst <= 3, `worst second: ${worst}, biggest step ${Math.max(...luma.map((l, i) => (i ? Math.abs(l - luma[i - 1]) : 0))).toFixed(1)}/255`);
ok("no full-screen white frame", Math.max(...luma) < 200, `brightest frame ${Math.max(...luma).toFixed(0)}/255`);
if (a) {
  const r = spawnSync(ffmpeg, ["-i", file, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const lufs = Number(r.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/)?.[1]), peak = Number(r.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
  ok("voice near -16 LUFS, no clipping", Math.abs(lufs + 16) <= 2 && peak < 0, `${lufs} LUFS, peak ${peak} dBFS`);
}
process.exit(bad ? 1 : 0);
