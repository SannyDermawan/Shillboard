import { describe, expect, it } from "vitest";
import { parsePreviewHtml } from "../lib/telegram";

const MINT = "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr";
const OLD = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";

const html = `
<section class="tgme_channel_history js-message_history">
 <div class="tgme_widget_message_wrap"><div class="tgme_widget_message text_not_supported_wrap js-widget_message" data-post="SomeCaller/41">
  <div class="tgme_widget_message_reply"><div class="tgme_widget_message_text">earlier: ${OLD}</div></div>
  <div class="tgme_widget_message_text js-message_text" dir="auto">🔥 New call<br/>CA: <code>${MINT}</code><br/><a href="https://dexscreener.com/solana/abc">Chart</a></div>
  <div class="tgme_widget_message_footer"><a class="tgme_widget_message_date" href="https://t.me/SomeCaller/41"><time datetime="2026-12-01T10:15:30+00:00" class="time">10:15</time></a></div>
 </div></div>
 <div class="tgme_widget_message_wrap"><div class="tgme_widget_message" data-post="SomeCaller/42">
  <div class="tgme_widget_message_text">just a chat message</div>
  <a class="tgme_widget_message_link_preview" href="https://pump.fun/coin/${MINT}">preview</a>
  <a class="tgme_widget_message_date" href="https://t.me/SomeCaller/42"><time datetime="2026-12-01T11:00:00+00:00">11:00</time></a>
 </div></div>
</section>`;

describe("t.me preview parser", () => {
  const page = parsePreviewHtml(html, "SomeCaller");
  it("reads id, time, url and text with line breaks", () => {
    expect(page.messages).toHaveLength(2);
    const m = page.messages[0];
    expect(m.messageId).toBe(41);
    expect(m.channel).toBe("somecaller");
    expect(m.ts).toBe(Date.UTC(2026, 11, 1, 10, 15, 30) / 1000);
    expect(m.url).toBe("https://t.me/SomeCaller/41");
    expect(m.text).toContain(`CA: ${MINT}`);
    expect(m.text.split("\n")[0]).toBe("🔥 New call");
    expect(page.minId).toBe(41);
  });
  it("drops the quoted reply preview", () => {
    expect(page.messages[0].text).not.toContain(OLD);
  });
  it("keeps link-preview hrefs (mint inside a URL)", () => {
    expect(page.messages[1].text).toContain(`pump.fun/coin/${MINT}`);
  });
  it("flags pages with no message history as preview-disabled", () => {
    expect(parsePreviewHtml("<html><body>redirect</body></html>", "x").previewDisabled).toBe(true);
    expect(page.previewDisabled).toBe(false);
  });
});
