// Parsing and validation for the "Check a channel" issue form.
// Plain CommonJS so the GitHub Actions workflow can require() it from actions/github-script
// without a build step. Nothing from the issue ever reaches a shell.
"use strict";

const USERNAME_RE = /^[A-Za-z][A-Za-z0-9_]{4,31}$/;
const RESERVED = new Set(["joinchat", "addstickers", "addemoji", "share", "proxy", "socks", "iv", "login", "setlanguage", "telegram", "telegrampassport"]);

/** Pull the "Telegram channel" answer out of an issue-form body (or take the first non-empty line). */
function fieldValue(body) {
  const text = String(body || "").slice(0, 5000);
  const m = text.match(/###\s*Telegram channel\s*\n+([^\n]*)/i);
  const raw = m ? m[1] : text.split("\n").find((l) => l.trim()) || "";
  return raw.trim();
}

/** Returns { ok: true, username } or { ok: false, reason }. */
function parseChannel(body) {
  let v = fieldValue(body);
  if (!v || v === "_No response_") return { ok: false, reason: "The channel field is empty." };
  if (v.length > 120) return { ok: false, reason: "That does not look like a Telegram link." };
  v = v.replace(/^<|>$/g, "").trim();
  v = v.replace(/^https?:\/\//i, "").replace(/^www\./i, "");
  const host = v.match(/^(t\.me|telegram\.me|telegram\.dog)\//i);
  if (host) v = v.slice(host[0].length);
  else if (/^[a-z0-9.-]+\.[a-z]{2,}\//i.test(v)) return { ok: false, reason: "Only t.me links are accepted." };
  if (/^s\//i.test(v)) v = v.slice(2);
  if (v.startsWith("+") || /^joinchat\//i.test(v)) return { ok: false, reason: "Invite links point to private chats, which Shillboard cannot read. Please send the channel's public @username." };
  v = v.replace(/^@/, "").replace(/[/?#].*$/, "");
  if (!USERNAME_RE.test(v)) return { ok: false, reason: "A public channel username has 5 to 32 letters, digits or underscores and starts with a letter." };
  if (RESERVED.has(v.toLowerCase()) || /bot$/i.test(v)) return { ok: false, reason: "That name is a Telegram feature or a bot, not a channel." };
  return { ok: true, username: v };
}

const REQUEST_ID_RE = /^[a-z0-9]{10}$/;
const VISITOR_RE = /^[a-f0-9]{10}$/;

/**
 * Adds a channel to data/channels.community.json through the contents API, retrying when another
 * request wrote first. Returns "added" or "exists".
 */
async function addCommunityChannel(github, repo, user, extra) {
  const key = user.toLowerCase();
  const path = "data/channels.community.json";
  for (let attempt = 0; ; attempt++) {
    let sha;
    let list = [];
    try {
      const { data } = await github.rest.repos.getContent({ ...repo, path, ref: "main" });
      sha = data.sha;
      list = JSON.parse(Buffer.from(data.content, "base64").toString("utf8"));
    } catch (e) {
      if (e.status !== 404) throw e;
    }
    if (list.some((c) => c.username.toLowerCase() === key)) return "exists";
    list.push({ username: user, title: "", subscribers: null, region: "global", language: "unknown", addedAt: new Date().toISOString(), ...extra });
    try {
      await github.rest.repos.createOrUpdateFileContents({
        ...repo,
        path,
        branch: "main",
        sha,
        message: `community: add @${user}`,
        content: Buffer.from(JSON.stringify(list, null, 2) + "\n").toString("base64"),
      });
      return "added";
    } catch (e) {
      if (![409, 422].includes(e.status) || attempt >= 4) throw e;
      await new Promise((res) => setTimeout(res, 1500 * (attempt + 1)));
    }
  }
}

module.exports = { USERNAME_RE, REQUEST_ID_RE, VISITOR_RE, RESERVED, parseChannel, fieldValue, addCommunityChannel };
