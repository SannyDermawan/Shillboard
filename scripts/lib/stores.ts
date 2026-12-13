import path from "node:path";
import type { CallResult, Candle, ChannelMessage } from "../../src/lib/scoring/types";
import type { PoolInfo, TokenMeta } from "./coingecko";
import { DATA } from "./util";

/** Shapes of the files the pipeline keeps under data/raw/. */

export interface ChannelInfo {
  username: string;
  title: string;
  subscribers: number | null;
  region: string;
  language: string;
  /** Curated list (data/channels.json) or suggested through the Check a channel form (data/channels.community.json). */
  group?: "curated" | "community";
}

export interface ChannelStore {
  username: string;
  fetchedAt: string | null;
  previewDisabled: boolean;
  /** From the channel header on t.me/s (used for community channels, whose title nobody typed in). */
  title?: string;
  subscribers?: number | null;
  messages: ChannelMessage[];
}

export interface TokenStore {
  address: string;
  /** "token" when the address is a mint, "pool" when it was a pool address resolved to `mint`. */
  kind: "token" | "pool" | "unknown";
  mint: string | null;
  meta: TokenMeta | null;
  pools: PoolInfo[];
  checkedAt: number;
}

export interface MarketStore {
  callId: string;
  mint: string;
  pool: string | null;
  poolsTried: string[];
  minute: Candle[];
  hour: Candle[];
  minuteAt: { h24?: Candle[]; d7?: Candle[] };
  /** Liquidity used for DEAD: at call time when captured live, at window close, or "current" while open. */
  liquidityUsd: number | null;
  liquidityKind: "at_call" | "at_window_close" | "current" | null;
  liquidityAt: number | null;
  source: CallResult["source"];
  updatedAt: number;
  complete: boolean;
}

export const slug = (username: string) => username.toLowerCase();
export const tgFile = (ch: string) => path.join(DATA, "raw", "telegram", `${slug(ch)}.json`);
export const tokenFile = (addr: string) => path.join(DATA, "raw", "tokens", `${addr}.json`);
export const safeId = (callId: string) => callId.replace(/[^a-zA-Z0-9_-]/g, "_");
export const marketFile = (callId: string) => path.join(DATA, "raw", "market", `${safeId(callId)}.json`);
