import { describe, expect, it } from "vitest";
import { holdersAround, parseHolders, parseTrades, summarizeFlow } from "../lib/enrich";
import { parsePreviewHtml } from "../lib/telegram";

const T = 1_765_000_000;
const iso = (ts: number) => new Date(ts * 1000).toISOString();
const trade = (ts: number, kind: string, usd: number, from: string, anomalous = false) => ({
  type: "trade",
  attributes: { block_timestamp: iso(ts), kind, volume_in_usd: String(usd), tx_from_address: from, is_anomalous: anomalous },
});

describe("trade flow around a call", () => {
  it("parses the trades body and drops anomalous trades", () => {
    const body = { data: [trade(T - 60, "buy", 100, "a"), trade(T + 60, "sell", 50, "b"), trade(T, "buy", 999, "c", true)], meta: { next_cursor: null } };
    expect(parseTrades(body)).toHaveLength(2);
  });

  it("splits volume into the windows before and after the post", () => {
    const trades = parseTrades({
      data: [
        trade(T - 3600, "buy", 1000, "old"), // outside the window
        trade(T - 600, "buy", 100, "a"),
        trade(T - 300, "buy", 50, "a"),
        trade(T - 100, "sell", 40, "x"),
        trade(T + 10, "buy", 400, "b"),
        trade(T + 20, "buy", 300, "c"),
        trade(T + 1700, "sell", 200, "b"),
        trade(T + 1900, "buy", 5000, "late"), // outside
      ],
    });
    const f = summarizeFlow(trades, T, false);
    expect(f).toMatchObject({ preBuyUsd: 150, preSellUsd: 40, postBuyUsd: 700, postSellUsd: 200, preBuyers: 1, postBuyers: 2, trades: 6, windowMin: 30 });
  });
});

describe("holders around a call", () => {
  const day = 86400;
  const body = { data: { attributes: { token_holders_list: [[iso(T - day), 100], [iso(T), 120], [iso(T + 7 * day), 90], [iso(T + 8 * day), 80]] } } };
  it("finds holders at the call and 7 days later", () => {
    const h = holdersAround(parseHolders(body), T + 3600);
    expect(h).toMatchObject({ atCall: 120, after7d: 90, growth7dPct: -25, latest: 80 });
  });
  it("returns nulls when the chart does not reach the call", () => {
    const h = holdersAround(parseHolders(body), T + 30 * day);
    expect(h?.atCall).toBeNull();
    expect(h?.growth7dPct).toBeNull();
  });
});

describe("post signatures", () => {
  it("reads the author and forwarded-from names from the preview", () => {
    const html = `<div class="tgme_channel_history"><div class="tgme_widget_message" data-post="chan/5">
      <div class="tgme_widget_message_forwarded_from">Forwarded from <a class="tgme_widget_message_forwarded_from_name">Other</a></div>
      <div class="tgme_widget_message_text">CA 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU</div>
      <span class="tgme_widget_message_from_author">Budi</span>
      <a class="tgme_widget_message_date"><time datetime="2026-12-01T00:00:00+00:00"></time></a></div></div>`;
    const m = parsePreviewHtml(html, "chan").messages[0];
    expect(m.author).toBe("Budi");
    expect(m.forwardedFrom).toBe("Other");
  });
});
