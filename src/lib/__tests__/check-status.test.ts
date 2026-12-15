import { describe, expect, it } from "vitest";
import { clock, findIssue, parseResult, phaseOf, resultFromRow, type GhComment, type GhIssue } from "../check-status";

const T0 = Date.parse("2026-12-13T07:07:00Z");
const issue = (over: Partial<GhIssue>): GhIssue => ({
  number: 2,
  title: "Check @shitcoinearly",
  body: "### Telegram channel\n\nhttps://t.me/shitcoinearly\n",
  state: "open",
  created_at: "2026-12-13T07:07:53Z",
  closed_at: null,
  html_url: "https://github.com/SannyDermawan/Shillboard/issues/2",
  labels: [{ name: "check-channel" }],
  ...over,
});
const bot = (body: string, at = "2026-12-13T07:27:12Z"): GhComment => ({ body, user: { type: "Bot" }, created_at: at });

describe("check-a-channel status", () => {
  it("finds the newest request for the channel, by title or by the link in the body", () => {
    const list = [
      issue({ number: 1, title: "Check @cryptoizoffice", body: "https://t.me/cryptoizoffice", created_at: "2026-12-13T07:08:30Z" }),
      issue({ number: 2 }),
      issue({ number: 3, title: "Check a channel", body: "t.me/s/ShitcoinEarly", created_at: "2026-12-13T07:09:00Z" }),
    ];
    expect(findIssue(list, "shitcoinearly", T0)?.number).toBe(3);
    // A longer name that only starts the same does not match.
    expect(findIssue([issue({ title: "Check @shitcoinearly2", body: "t.me/shitcoinearly2" })], "shitcoinearly", T0)).toBeNull();
    // Requests from well before the visitor pressed the button are ignored.
    expect(findIssue(list, "shitcoinearly", T0 + 3600e3)).toBeNull();
    // Issues without the check-channel label are ignored.
    expect(findIssue([issue({ labels: [] })], "shitcoinearly", T0)).toBeNull();
  });

  it("reads the stage from the labels the bot sets", () => {
    expect(phaseOf(null)).toBe("waiting");
    expect(phaseOf(issue({}))).toBe("received");
    expect(phaseOf(issue({ labels: [{ name: "check-channel" }, { name: "queued" }] }))).toBe("queued");
    expect(phaseOf(issue({ state: "closed", labels: [{ name: "check-channel" }, { name: "done" }] }))).toBe("done");
    expect(phaseOf(issue({ state: "closed", labels: [{ name: "check-channel" }, { name: "rejected" }] }))).toBe("rejected");
    expect(phaseOf(issue({ state: "closed", labels: [{ name: "check-channel" }, { name: "try-later" }] }))).toBe("later");
  });

  it("parses the grade reply the bot posts", () => {
    const r = parseResult([
      bot("<!-- shillboard-channel:shitcoinearly -->\nGot it. @shitcoinearly is in the queue.", "2026-12-13T07:08:05Z"),
      bot(
        "**@shitcoinearly: grade F** (score 16.9 of 100) from 33 scored calls in the last 30 days.\n\n- Median return 24h after a call: -75.4%\n- Calls up after 7 days: 9%\n- Tokens that died: 88%\n\nFull report with every call: https://example.org/caller/shitcoinearly",
      ),
    ]);
    expect(r).toEqual({ kind: "graded", grade: "F", score: 16.9, calls: 33, median24h: "-75.4%", up7d: "9%", died: "88%" });
  });

  it("parses the other replies as plain text, without links or markup", () => {
    expect(parseResult([bot("@x was read: 12 calls found, 7 scored in the last 30 days. That is not enough for a grade yet, so ...")])).toEqual({ kind: "ungraded", calls: 7 });
    expect(parseResult([bot("@x has its public web preview switched off, so Shillboard cannot read its posts.")])).toEqual({ kind: "unreadable" });
    const note = parseResult([bot("Thanks! To keep the **free** data budget fair, try https://evil.example tomorrow.\n\nMore text")]);
    expect(note).toEqual({ kind: "note", text: "Thanks! To keep the free data budget fair, try  tomorrow." });
    expect(parseResult([{ body: "grade A** (score 99 of 100) from 50 scored calls", user: { type: "User" }, created_at: "2026-12-13T08:00:00Z" }])).toBeNull();
  });

  it("formats the timer", () => {
    expect(clock(0)).toBe("0:00");
    expect(clock(19 * 60_000 + 19_000)).toBe("19:19");
    expect(clock(3600_000 + 65_000)).toBe("1:01:05");
  });
});

describe("result from a leaderboard row", () => {
  const base = { username: "x", title: "X", grade: null, score: null, scoredCalls: 150, totalTracked: 150, medianR24h: -50, pctPositive7d: null, pctDead: null, previewDisabled: false };
  it("says the calls are too new when there are enough but none has a 7-day result", () => {
    expect(resultFromRow(base as never)).toEqual({ kind: "ungraded", calls: 150, reason: "young" });
  });
  it("says there are too few calls below the minimum", () => {
    expect(resultFromRow({ ...base, scoredCalls: 7 } as never)).toEqual({ kind: "ungraded", calls: 7 });
  });
});
