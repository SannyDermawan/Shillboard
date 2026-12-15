/** Levels the raw voice clips in .cache/voice (line-01.mp3 is caption 1) to -16 LUFS and makes each fit before the next caption. */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { CAPTIONS, TOTAL } from "../src/timeline";
import { ffmpeg, ffprobe } from "./ffmpeg";

const dir = path.resolve(import.meta.dirname, "..");
fs.mkdirSync(path.join(dir, "public/voice"), { recursive: true });
CAPTIONS.forEach((c, i) => {
  const name = `line-${String(i + 1).padStart(2, "0")}.mp3`;
  const src = path.join(dir, ".cache/voice", name);
  if (!fs.existsSync(src)) return console.log(`${name} missing`);
  const len = Number(execFileSync(ffprobe, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], { encoding: "utf8" }));
  const room = (CAPTIONS[i + 1]?.from ?? TOTAL) - c.from;
  const speed = len > room - 0.15 ? 1.05 : 1; // at most 5% faster
  execFileSync(ffmpeg, ["-y", "-v", "error", "-i", src, "-af", `atempo=${speed},loudnorm=I=-16:TP=-1.5:LRA=11`, "-ar", "48000", "-b:a", "192k", path.join(dir, "public/voice", name)]);
  if (len / speed > room) console.log(`${name} is ${(len / speed - room).toFixed(2)} s too long for its caption`);
});
