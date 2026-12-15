/** Renders the MP4, captions, thumbnail and review stills into out/. */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { CAPTIONS } from "../src/timeline";
import { ffmpeg } from "./ffmpeg";

const dir = path.resolve(import.meta.dirname, "..");
const out = (f: string) => path.join(dir, "out", f);
const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { cwd: dir, stdio: "inherit" });
fs.mkdirSync(out(""), { recursive: true });

run(process.execPath, ["node_modules/tsx/dist/cli.mjs", "scripts/data.ts"]);
run(process.execPath, ["node_modules/@remotion/cli/remotion-cli.js", "render", "src/Root.tsx", "ShillboardDemo", out("raw.mp4"), "--codec=h264", "--crf=17", "--pixel-format=yuv420p", "--color-space=bt709", "--audio-bitrate=192k", "--log=error", ...(process.env.CHROME ? [`--browser-executable=${process.env.CHROME}`] : [])]);

const hasVoice = fs.readdirSync(path.join(dir, "public/voice")).some((f) => f.endsWith(".mp3"));
// The picture is copied as rendered; with a voice, the mix is brought to -16 LUFS.
run(ffmpeg, ["-y", "-v", "error", "-i", out("raw.mp4"), "-c:v", "copy", ...(hasVoice ? ["-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k"] : ["-an"]), "-movflags", "+faststart", out("shillboard-demo.mp4")]);
fs.rmSync(out("raw.mp4"));

const ts = (s: number) => { const ms = Math.round(s * 1000); const p = (n: number, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
fs.writeFileSync(out("shillboard-demo.srt"), CAPTIONS.map((c, i) => `${i + 1}\n${ts(c.from)} --> ${ts(c.to)}\n${c.text}\n`).join("\n"));

const still = (t: number, f: string, vf?: string) => run(ffmpeg, ["-y", "-v", "error", "-ss", String(t), "-i", out("shillboard-demo.mp4"), "-frames:v", "1", ...(vf ? ["-vf", vf] : []), out(f)]);
still(26.5, "thumbnail.png", "scale=1280:720:flags=lanczos");
[2, 8, 14, 25, 77, 173].forEach((t, i) => still(t, `still-${i + 1}.png`));
console.log("rendered out/shillboard-demo.mp4");
