import fs from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(__dirname, "..", "..");
export const DATA = process.env.SHILLBOARD_DATA_DIR ? path.resolve(process.env.SHILLBOARD_DATA_DIR) : path.join(ROOT, "data");

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const nowSec = () => Math.floor(Date.now() / 1000);

export function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(file: string, data: unknown, pretty = false) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, pretty ? 2 : 0) + "\n");
  fs.renameSync(tmp, file);
}

/** Simple spacing limiter: at most one call per `intervalMs`. */
export function limiter(intervalMs: number) {
  let next = 0;
  return async () => {
    const now = Date.now();
    const wait = Math.max(0, next - now);
    next = Math.max(now, next) + intervalMs;
    if (wait) await sleep(wait);
  };
}

export const log = (...a: unknown[]) => console.log(new Date().toISOString().slice(11, 19), ...a);
