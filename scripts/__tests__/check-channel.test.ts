import { describe, expect, it } from "vitest";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { parseChannel } = require("../check-channel.cjs") as { parseChannel: (b: string) => { ok: boolean; username?: string; reason?: string } };

const form = (v: string) => `### Telegram channel\n\n${v}\n\n### Please confirm\n\n- [X] I understand`;

describe("check a channel: input parsing", () => {
  it.each([
    ["https://t.me/examplecalls", "examplecalls"],
    ["t.me/s/ExampleCalls", "ExampleCalls"],
    ["@example_calls", "example_calls"],
    ["example_calls", "example_calls"],
    ["https://telegram.me/examplecalls/123", "examplecalls"],
    ["<https://t.me/examplecalls?start=x>", "examplecalls"],
  ])("accepts %s", (input, user) => {
    expect(parseChannel(form(input))).toEqual({ ok: true, username: user });
  });

  it.each([
    "",
    "_No response_",
    "https://t.me/+AbCdEf123",
    "https://t.me/joinchat/AbCdEf",
    "https://evil.com/examplecalls",
    "t.me/abc",
    "t.me/1abcdef",
    "t.me/example;rm -rf /",
    "$(curl evil)",
    "t.me/shillboard_bot",
    "a".repeat(200),
  ])("rejects %j", (input) => {
    expect(parseChannel(form(input)).ok).toBe(false);
  });

  it("only reads the channel field", () => {
    expect(parseChannel("### Telegram channel\n\n@goodchannel\n\n### Other\n\n$(id)")).toEqual({ ok: true, username: "goodchannel" });
  });
});
