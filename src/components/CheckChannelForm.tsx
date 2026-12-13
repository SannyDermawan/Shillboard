"use client";
import { useMemo, useState } from "react";

const REPO = "https://github.com/SannyDermawan/Shillboard";
const USERNAME_RE = /^[A-Za-z][A-Za-z0-9_]{4,31}$/;

/** Same rules as scripts/check-channel.cjs, so people see a problem before they open GitHub. */
function normalize(v: string): { user: string | null; error: string | null } {
  let s = v.trim();
  if (!s) return { user: null, error: null };
  s = s.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/^(t\.me|telegram\.me|telegram\.dog)\//i, "").replace(/^s\//i, "");
  if (s.startsWith("+") || /^joinchat\//i.test(s)) return { user: null, error: "Invite links are private chats. Use the channel's public @username." };
  s = s.replace(/^@/, "").replace(/[/?#].*$/, "");
  if (!USERNAME_RE.test(s)) return { user: null, error: "Public usernames have 5 to 32 letters, digits or underscores and start with a letter." };
  if (/bot$/i.test(s)) return { user: null, error: "That is a bot, not a channel." };
  return { user: s, error: null };
}

export function CheckChannelForm({ known }: { known: Record<string, { title: string; group: string }> }) {
  const [v, setV] = useState("");
  const { user, error } = useMemo(() => normalize(v), [v]);
  const hit = user ? known[user.toLowerCase()] : undefined;
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const href = user ? `${REPO}/issues/new?template=check-channel.yml&title=${encodeURIComponent(`Check @${user}`)}&channel=${encodeURIComponent(`https://t.me/${user}`)}` : undefined;

  return (
    <div className="rounded-xl border border-border bg-surface-1 p-5 sm:p-6">
      <label htmlFor="tg" className="label text-fg-3">
        Public Telegram channel
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="tg"
          value={v}
          onChange={(e) => setV(e.target.value)}
          placeholder="https://t.me/examplecalls"
          autoComplete="off"
          spellCheck={false}
          className="num h-12 flex-1 rounded-md border border-border-strong bg-bg px-4 text-[15px] text-fg outline-none transition-colors placeholder:text-fg-3 focus:border-fg-3"
        />
        {hit ? (
          <a href={`${base}/caller/${user!.toLowerCase()}`} className="inline-flex h-12 items-center justify-center rounded-md bg-fg px-5 text-[14px] font-semibold text-bg transition-opacity hover:opacity-90">
            Open its report
          </a>
        ) : (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!href}
            className={`inline-flex h-12 items-center justify-center rounded-md px-5 text-[14px] font-semibold transition-opacity ${href ? "bg-fg text-bg hover:opacity-90" : "pointer-events-none bg-surface-3 text-fg-3"}`}
          >
            Ask for a grade on GitHub ↗
          </a>
        )}
      </div>
      <p className={`mt-2 min-h-5 text-[13px] ${error ? "text-neg" : "text-fg-3"}`}>
        {error ??
          (hit
            ? `@${user} is already tracked${hit.group === "community" ? " as community-submitted" : " on the curated board"}.`
            : user
              ? `Will request t.me/${user}. GitHub opens with the form filled in; press Create.`
              : "Paste a link or an @username.")}
      </p>
    </div>
  );
}
