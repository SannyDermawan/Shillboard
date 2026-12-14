"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ApiTracker, IssueTracker, STORE, saveTracked, type TrackedCheck } from "@/components/CheckTracker";
import { REQUEST_ID_RE, USERNAME_RE, normalizeChannel } from "@/lib/check-status";

const REPO = "https://github.com/SannyDermawan/Shillboard";
/** On Vercel the site grades channels itself; the static GitHub Pages build falls back to a GitHub issue. */
const ON_SITE = process.env.NEXT_PUBLIC_CHECK_API === "1";

function readSaved(): TrackedCheck | null {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) || "null");
    if (!raw || typeof raw.user !== "string" || !USERNAME_RE.test(raw.user) || !Number.isFinite(raw.startedAt)) return null;
    if (Date.now() - raw.startedAt > 3 * 86400e3) return null;
    const id = typeof raw.id === "string" && REQUEST_ID_RE.test(raw.id) ? raw.id : undefined;
    // A saved on-site request only makes sense where the site can answer for it, and the reverse.
    if (ON_SITE !== !!id) return null;
    return { user: raw.user, startedAt: raw.startedAt, id, issue: Number.isInteger(raw.issue) ? raw.issue : undefined };
  } catch {
    return null;
  }
}

export function CheckChannelForm({ known }: { known: Record<string, { title: string; group: string }> }) {
  const router = useRouter();
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const [v, setV] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [fallback, setFallback] = useState(!ON_SITE);
  const [tracked, setTracked] = useState<TrackedCheck | null>(null);
  const { user, error } = useMemo(() => normalizeChannel(v), [v]);
  const hit = user ? known[user.toLowerCase()] : undefined;
  const href = user ? formUrl(user) : undefined;

  // Reopening the page brings back a request this browser is already following, timer included.
  useEffect(() => {
    const saved = readSaved();
    if (saved) queueMicrotask(() => setTracked(saved));
  }, []);

  const clear = () => {
    saveTracked(null);
    setTracked(null);
    setV("");
    setSendError(null);
  };

  const startIssue = () => {
    if (!user) return;
    const c: TrackedCheck = { user, startedAt: Date.now() };
    saveTracked(c);
    setTracked(c);
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || hit || sending) return;
    setSending(true);
    setSendError(null);
    try {
      const r = await fetch(`${base}/api/check`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ channel: user }) });
      const j = (await r.json().catch(() => ({}))) as { id?: string; channel?: string; error?: string; already?: boolean };
      if (r.ok && j.id && REQUEST_ID_RE.test(j.id)) {
        const c: TrackedCheck = { user: j.channel || user, startedAt: Date.now(), id: j.id };
        saveTracked(c);
        router.push(`/check/${j.id}`);
        return;
      }
      if (j.already && j.channel) return router.push(`/caller/${j.channel}`);
      setSendError(j.error || "Something went wrong. Please try again.");
      if (r.status === 503 || r.status >= 500) setFallback(true);
    } catch {
      setSendError("Could not reach Shillboard. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const busy = tracked && !tracked.id ? false : !!tracked;

  return (
    <>
      <form onSubmit={send} className="rounded-xl border border-border bg-surface-1 p-5 sm:p-6">
        <label htmlFor="tg" className="label text-fg-3">
          Public Telegram channel
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="tg"
            value={v}
            onChange={(e) => {
              setV(e.target.value);
              setSendError(null);
            }}
            placeholder="https://t.me/examplecalls"
            autoComplete="off"
            spellCheck={false}
            className="num h-12 flex-1 rounded-md border border-border-strong bg-bg px-4 text-[15px] text-fg outline-none transition-colors placeholder:text-fg-3 focus:border-fg-3"
          />
          {hit ? (
            <a href={`${base}/caller/${user!.toLowerCase()}`} className="inline-flex h-12 items-center justify-center rounded-md bg-fg px-5 text-[14px] font-semibold text-bg transition-opacity hover:opacity-90">
              Open its report
            </a>
          ) : ON_SITE && !fallback ? (
            <button
              type="submit"
              disabled={!user || sending || busy}
              className="inline-flex h-12 min-w-[148px] items-center justify-center gap-2 rounded-md bg-fg px-5 text-[14px] font-semibold text-bg transition-opacity hover:opacity-90 disabled:bg-surface-3 disabled:text-fg-3"
            >
              {sending ? (
                <>
                  <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
                  Starting
                </>
              ) : (
                "Grade this channel"
              )}
            </button>
          ) : (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={startIssue}
              aria-disabled={!href}
              className={`inline-flex h-12 items-center justify-center gap-2 rounded-md px-5 text-[14px] font-semibold transition-opacity ${href ? "bg-fg text-bg hover:opacity-90" : "pointer-events-none bg-surface-3 text-fg-3"}`}
            >
              <GitHubMark />
              Ask for a grade on GitHub ↗
            </a>
          )}
        </div>
        <p className={`mt-2 min-h-5 text-[13px] ${error || sendError ? "text-neg" : "text-fg-3"}`}>
          {error ??
            sendError ??
            (hit
              ? `@${user} is already tracked${hit.group === "community" ? " as community-submitted" : " on the curated board"}.`
              : busy && tracked
                ? `You are following @${tracked.user} below. One request at a time.`
                : user
                  ? ON_SITE && !fallback
                    ? `Will read t.me/s/${user}. No account needed.`
                    : `Will request t.me/${user}. GitHub opens with the form filled in; press Create.`
                  : "Paste a link or an @username.")}
        </p>
        {ON_SITE && !fallback ? (
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-fg-3">
            {["No sign-in, no wallet", "About 15 minutes", "3 channels per visitor a day"].map((t) => (
              <span key={t} className="inline-flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-pos" aria-hidden />
                {t}
              </span>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-border bg-bg px-4 py-3">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-surface-3 text-fg">
              <GitHubMark />
            </span>
            <p className="text-[13px] leading-relaxed text-fg-2">
              <span className="font-semibold text-fg">Sending a request needs a free GitHub account.</span> You sign in on github.com, not here: Shillboard
              never sees or connects to your account. Reading grades needs no account at all.
            </p>
          </div>
        )}
      </form>
      {tracked && (
        <div className="mt-4">
          {tracked.id ? (
            <ApiTracker key={tracked.id} id={tracked.id} user={tracked.user} startedAt={tracked.startedAt} onClear={clear} />
          ) : (
            <IssueTracker key={`${tracked.user}-${tracked.startedAt}`} check={tracked} githubHref={formUrl(tracked.user)} onClear={clear} />
          )}
        </div>
      )}
    </>
  );
}

function formUrl(user: string) {
  return `${REPO}/issues/new?template=check-channel.yml&title=${encodeURIComponent(`Check @${user}`)}&channel=${encodeURIComponent(`https://t.me/${user}`)}`;
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
