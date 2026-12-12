/**
 * Tiny SHA-256 Merkle tree, shared by the pipeline (which publishes the root on Solana devnet)
 * and the website's Verify page (which recomputes it in the browser).
 * Leaves are the UTF-8 strings produced by `leafString`; internal nodes hash(left || right),
 * an odd node is promoted unchanged. Hex lower case throughout.
 */
export interface LeaderboardLeaf {
  channel: string;
  grade: string | null;
  score: number | null;
  scoredCalls: number;
  medianR24h: number | null;
  pctPositive7d: number | null;
  pctDead: number | null;
}

const fmt = (x: number | null) => (x === null ? "null" : x.toFixed(4));

export function leafString(l: LeaderboardLeaf): string {
  return [
    "shillboard/v1",
    l.channel.toLowerCase(),
    l.grade ?? "NA",
    fmt(l.score),
    String(l.scoredCalls),
    fmt(l.medianR24h),
    fmt(l.pctPositive7d),
    fmt(l.pctDead),
  ].join("|");
}

const toHex = (b: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const fromHex = (h: string) => new Uint8Array(h.match(/../g)!.map((x) => parseInt(x, 16)));

async function sha256(data: Uint8Array): Promise<string> {
  const buf = await globalThis.crypto.subtle.digest("SHA-256", data as BufferSource);
  return toHex(buf);
}

export async function hashLeaf(s: string): Promise<string> {
  return sha256(new TextEncoder().encode(s));
}

/** Returns the root and every level (level 0 = leaf hashes, sorted by channel). */
export async function merkle(leaves: LeaderboardLeaf[]): Promise<{ root: string; levels: string[][] }> {
  const sorted = [...leaves].sort((a, b) => a.channel.toLowerCase().localeCompare(b.channel.toLowerCase()));
  return merkleFromStrings(sorted.map(leafString));
}

/** Same tree from already formatted leaf strings, kept in the order given. Used by the Verify page. */
export async function merkleFromStrings(leafStrings: string[]): Promise<{ root: string; levels: string[][] }> {
  let level = await Promise.all(leafStrings.map((s) => hashLeaf(s)));
  const levels = [level];
  if (!level.length) return { root: await sha256(new Uint8Array()), levels };
  while (level.length > 1) {
    const next: string[] = [];
    for (let i = 0; i < level.length; i += 2) {
      if (i + 1 === level.length) next.push(level[i]);
      else next.push(await sha256(concat(fromHex(level[i]), fromHex(level[i + 1]))));
    }
    level = next;
    levels.push(level);
  }
  return { root: level[0], levels };
}

function concat(a: Uint8Array, b: Uint8Array) {
  const joined = new Uint8Array(a.length + b.length);
  joined.set(a);
  joined.set(b, a.length);
  return joined;
}

/** Proof for one leaf: sibling hashes bottom-up with their side. */
export function proofFor(levels: string[][], index: number): { hash: string; side: "L" | "R" }[] {
  const proof: { hash: string; side: "L" | "R" }[] = [];
  let i = index;
  for (let d = 0; d < levels.length - 1; d++) {
    const lvl = levels[d];
    const sib = i % 2 === 0 ? i + 1 : i - 1;
    if (sib < lvl.length) proof.push({ hash: lvl[sib], side: i % 2 === 0 ? "R" : "L" });
    i = Math.floor(i / 2);
  }
  return proof;
}

export async function verifyProof(leaf: string, proof: { hash: string; side: "L" | "R" }[], root: string) {
  let h = await hashLeaf(leaf);
  for (const p of proof) {
    const a = fromHex(p.side === "L" ? p.hash : h);
    const b = fromHex(p.side === "L" ? h : p.hash);
    const joined = new Uint8Array(a.length + b.length);
    joined.set(a);
    joined.set(b, a.length);
    h = await sha256(joined);
  }
  return h === root;
}
