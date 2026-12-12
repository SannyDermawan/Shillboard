import bs58 from "bs58";
import { DUPLICATE_WINDOW_SEC } from "./constants";
import type { Call, ChannelMessage } from "./types";

/** Base58 alphabet, 32-44 chars: the shape of a Solana public key. */
const CANDIDATE = /(?<![1-9A-HJ-NP-Za-km-z])[1-9A-HJ-NP-Za-km-z]{32,44}(?![1-9A-HJ-NP-Za-km-z])/g;

/** Addresses that are never memecoin calls: system programs, wrapped SOL, stablecoins. */
export const IGNORED_MINTS = new Set<string>([
  "So11111111111111111111111111111111111111112", // wSOL
  "11111111111111111111111111111111", // System program
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // USDC
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", // USDT
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", // SPL token program
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb", // Token-2022
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL", // Associated token program
  "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P", // pump.fun program
  "JUP6LkbZbjS1jKKwapdHNH6Kz5XL7G6UgD5e8B6f7wT", // Jupiter
]);

/** True when `s` decodes from base58 to exactly 32 bytes (a valid ed25519 public key length). */
export function isValidSolanaAddress(s: string): boolean {
  try {
    return bs58.decode(s).length === 32;
  } catch {
    return false;
  }
}

/**
 * Extract candidate token mints from a message, in order of first appearance,
 * de-duplicated. Links such as dexscreener.com/solana/<addr> or pump.fun/<addr>
 * are covered because the address appears verbatim in the URL.
 * Note: whether a candidate is a real token is decided later by CoinGecko
 * (a token with no Solana pool is dropped as "no_pool").
 */
export function extractMints(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(CANDIDATE)) {
    let addr = m[0];
    // pump.fun mints end in "pump" and are 44 chars; plain matches can include
    // trailing text only if glued with base58 chars, which the lookarounds prevent.
    if (IGNORED_MINTS.has(addr)) continue;
    if (!isValidSolanaAddress(addr)) continue;
    if (!out.includes(addr)) out.push(addr);
    addr = "";
  }
  return out;
}

export function makeExcerpt(text: string, max = 180): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : clean.slice(0, max - 1).trimEnd() + "…";
}

/**
 * Turn channel messages into calls.
 * Rule: a later mention of the same mint in the same channel within
 * DUPLICATE_WINDOW_SEC of the previous *call* is not a new call.
 * Messages are processed in time order regardless of input order.
 */
export function detectCalls(
  messages: ChannelMessage[],
  /** Map a raw address to the token mint it stands for (e.g. a pool address); null drops it. */
  resolve: (addr: string) => string | null = (a) => a,
): Call[] {
  const sorted = [...messages].sort((a, b) => a.ts - b.ts || a.messageId - b.messageId);
  const lastCall = new Map<string, number>(); // `${channel}|${mint}` -> ts of last counted call
  const calls: Call[] = [];
  for (const msg of sorted) {
    const mints = [...new Set(extractMints(msg.text).map(resolve).filter((m): m is string => !!m))];
    for (const mint of mints) {
      const key = `${msg.channel}|${mint}`;
      const prev = lastCall.get(key);
      if (prev !== undefined && msg.ts - prev < DUPLICATE_WINDOW_SEC) continue;
      lastCall.set(key, msg.ts);
      calls.push({
        id: `${msg.channel}:${msg.messageId}:${mint}`,
        channel: msg.channel,
        messageId: msg.messageId,
        ts: msg.ts,
        mint,
        url: msg.url,
        excerpt: makeExcerpt(msg.text),
      });
    }
  }
  return calls;
}
