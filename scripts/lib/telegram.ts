import * as cheerio from "cheerio";
import type { ChannelMessage } from "../../src/lib/scoring/types";
import { limiter, log, sleep } from "./util";

/**
 * Reads PUBLIC Telegram channels through their web preview (https://t.me/s/<channel>).
 * No account, no private groups. At most one request every 2 seconds (shared limiter).
 */
const throttle = limiter(Number(process.env.TG_INTERVAL_MS ?? 2100));
const UA = "Mozilla/5.0 (compatible; ShillboardBot/1.0; +https://github.com/SannyDermawan/shillboard)";

export interface PageResult {
  messages: ChannelMessage[];
  /** Smallest message id on the page (for ?before= paging). */
  minId: number | null;
  previewDisabled: boolean;
  /** Channel header (only on t.me/s pages that show it). */
  title?: string;
  subscribers?: number | null;
}

/** "12.3K subscribers" -> 12300 */
export function parseCount(s: string): number | null {
  const m = s.replace(/[\s,]/g, "").match(/^([\d.]+)([KkMm]?)/);
  if (!m) return null;
  const n = parseFloat(m[1]) * (/[Kk]/.test(m[2]) ? 1e3 : /[Mm]/.test(m[2]) ? 1e6 : 1);
  return Number.isFinite(n) ? Math.round(n) : null;
}

/** Parse one t.me/s page. Exported for unit tests. */
export function parsePreviewHtml(html: string, channel: string): PageResult {
  const $ = cheerio.load(html);
  const out: ChannelMessage[] = [];
  $("div.tgme_widget_message[data-post]").each((_, el) => {
    const post = $(el).attr("data-post") ?? "";
    const [ch, idStr] = post.split("/");
    const id = Number(idStr);
    if (!ch || !Number.isFinite(id)) return;
    const dt = $(el).find("a.tgme_widget_message_date time[datetime]").attr("datetime")
      ?? $(el).find("time[datetime]").last().attr("datetime");
    if (!dt) return;
    const ts = Math.floor(new Date(dt).getTime() / 1000);
    // Own text only: drop the quoted reply preview, which repeats an earlier post.
    const body = $(el).find(".tgme_widget_message_text").not(".tgme_widget_message_reply .tgme_widget_message_text").first();
    const clone = body.clone();
    clone.find("br").replaceWith("\n");
    const text = clone.text();
    // Links can hold the mint (dexscreener.com/solana/<addr>, pump.fun/coin/<addr>, ...).
    const hrefs: string[] = [];
    body.find("a[href]").each((__, a) => {
      const h = $(a).attr("href");
      if (h) hrefs.push(h);
    });
    $(el).find(".tgme_widget_message_inline_keyboard a[href], a.tgme_widget_message_link_preview[href]").each((__, a) => {
      const h = $(a).attr("href");
      if (h) hrefs.push(h);
    });
    const author = $(el).find(".tgme_widget_message_from_author").first().text().trim();
    const fwd = $(el).find(".tgme_widget_message_forwarded_from_name").first().text().trim();
    out.push({
      channel: channel.toLowerCase(),
      messageId: id,
      ts,
      text: [text, ...hrefs].join("\n").trim(),
      url: `https://t.me/${ch}/${id}`,
      ...(author ? { author: author.slice(0, 64) } : {}),
      ...(fwd ? { forwardedFrom: fwd.slice(0, 64) } : {}),
    });
  });
  const ids = out.map((m) => m.messageId);
  const title = $(".tgme_channel_info_header_title").first().text().trim().slice(0, 80);
  let subscribers: number | null = null;
  $(".tgme_channel_info_counter").each((_, el) => {
    if (/subscriber|member/i.test($(el).find(".counter_type").text())) subscribers = parseCount($(el).find(".counter_value").text());
  });
  return {
    ...(title ? { title } : {}),
    subscribers,
    messages: out,
    minId: ids.length ? Math.min(...ids) : null,
    previewDisabled: out.length === 0 && !html.includes("tgme_channel_history"),
  };
}

export async function fetchPage(channel: string, before?: number): Promise<PageResult> {
  const url = `https://t.me/s/${encodeURIComponent(channel)}${before ? `?before=${before}` : ""}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    await throttle();
    try {
      const res = await fetch(url, { headers: { "user-agent": UA, "accept-language": "en" } });
      if (res.status === 429) {
        log(`telegram 429 on ${channel}, backing off`);
        await sleep(30_000 * (attempt + 1));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parsePreviewHtml(await res.text(), channel);
    } catch (e) {
      log(`telegram fetch failed ${url}: ${(e as Error).message}`);
      await sleep(5000 * (attempt + 1));
    }
  }
  return { messages: [], minId: null, previewDisabled: false };
}

/**
 * Fetch messages newer than `knownMaxId`, and page back until `sinceTs` (or maxPages).
 */
export async function fetchChannel(
  channel: string,
  opts: { sinceTs: number; knownMaxId?: number; knownMinId?: number; knownMinTs?: number; maxPages: number },
): Promise<{ messages: ChannelMessage[]; previewDisabled: boolean; title?: string; subscribers?: number | null }> {
  const all = new Map<number, ChannelMessage>();
  let before: number | undefined;
  let pages = 0;
  let previewDisabled = false;
  let title: string | undefined;
  let subscribers: number | null | undefined;
  while (pages < opts.maxPages) {
    const page = await fetchPage(channel, before);
    pages++;
    if (pages === 1) {
      if (page.previewDisabled) previewDisabled = true;
      title = page.title;
      subscribers = page.subscribers;
    }
    if (!page.messages.length || page.minId === null) break;
    for (const m of page.messages) all.set(m.messageId, m);
    const oldest = Math.min(...page.messages.map((m) => m.ts));
    const reachedKnown = opts.knownMaxId !== undefined && page.minId <= opts.knownMaxId;
    // Stop when we reach already-stored messages, unless the store does not yet go back far enough.
    if (reachedKnown && (opts.knownMinTs ?? Infinity) <= opts.sinceTs) break;
    if (oldest < opts.sinceTs) break;
    if (before !== undefined && page.minId >= before) break; // no progress
    // Skip over the stored range when we still need older history.
    before = reachedKnown && opts.knownMinId !== undefined ? Math.min(page.minId, opts.knownMinId) : page.minId;
  }
  log(`telegram ${channel}: ${all.size} messages in ${pages} pages`);
  return { messages: [...all.values()], previewDisabled, title, subscribers };
}
