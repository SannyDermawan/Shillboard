"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { fmtCompact, fmtPct, fmtPlainPct, fmtUsd, relTime, signClass } from "@/lib/format";
import { gradeKey } from "@/lib/grade-style";
import type { Grade } from "@/lib/scoring/types";
import { Avatar } from "./Avatar";
import { GradeBadge } from "./GradeBadge";

export interface CompareRow {
  channel: string;
  username: string;
  title: string;
  rank: number | null;
  group: "curated" | "community";
  subscribers: number | null;
  grade: Grade | null;
  score: number | null;
  scored: number;
  medianR1h: number | null;
  medianR24h: number | null;
  pctUp7d: number | null;
  pctDead: number | null;
  winRate24h: number | null;
  postBuyUsd: number | null;
  holderGrowth: number | null;
  lastCallTs: number | null;
}

const MAX = 4;
type Better = "high" | "low" | null;
const METRICS: { key: keyof CompareRow; label: string; better: Better; fmt: (v: number | null) => string; signed?: boolean; hint: string }[] = [
  { key: "score", label: "Score", better: "high", fmt: (v) => (v === null ? "–" : v.toFixed(1)), hint: "0 to 100, the number behind the grade" },
  { key: "medianR24h", label: "Median 24h", better: "high", fmt: fmtPct, signed: true, hint: "typical return a day after the post" },
  { key: "medianR1h", label: "Median 1h", better: "high", fmt: fmtPct, signed: true, hint: "typical return an hour after the post" },
  { key: "winRate24h", label: "Win rate 24h", better: "high", fmt: (v) => fmtPlainPct(v), hint: "share of calls up after 24h" },
  { key: "pctUp7d", label: "Up after 7 days", better: "high", fmt: (v) => fmtPlainPct(v), hint: "share of calls higher a week later" },
  { key: "pctDead", label: "Tokens that died", better: "low", fmt: (v) => fmtPlainPct(v), hint: "lower is better" },
  { key: "postBuyUsd", label: "Bought in 30 min after", better: "high", fmt: fmtUsd, hint: "median, from CoinGecko on-chain trades" },
  { key: "holderGrowth", label: "Holder change 7d", better: "high", fmt: fmtPct, signed: true, hint: "median, from CoinGecko holders data" },
  { key: "scored", label: "Scored calls", better: null, fmt: (v) => (v === null ? "–" : String(v)), hint: "more calls, more reliable grade" },
  { key: "subscribers", label: "Subscribers", better: null, fmt: fmtCompact, hint: "from the public channel page" },
];

function bestIndex(vals: (number | null)[], better: Better): number[] {
  if (!better) return [];
  const present = vals.map((v, i) => [v, i] as const).filter(([v]) => v !== null) as [number, number][];
  if (present.length < 2) return [];
  const target = better === "high" ? Math.max(...present.map(([v]) => v)) : Math.min(...present.map(([v]) => v));
  return present.filter(([v]) => v === target).map(([, i]) => i);
}

export function Compare({ rows, now }: { rows: CompareRow[]; now: number }) {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const byId = useMemo(() => new Map(rows.map((r) => [r.channel, r])), [rows]);
  // With no ?c= at all, open on a strong, a middle and a weak graded channel, so the
  // page shows a comparison at once. An explicit empty ?c= keeps it empty.
  const defaults = useMemo(() => {
    const g = rows.filter((r) => r.rank !== null).sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
    if (g.length < 3) return g.map((r) => r.channel);
    const top = g[0], low = g[g.length - 1];
    const half = ((top.score ?? 0) + (low.score ?? 0)) / 2;
    const mid = g.slice(1, -1).reduce((a, b) => (Math.abs((b.score ?? 0) - half) < Math.abs((a.score ?? 0) - half) ? b : a));
    return [top, mid, low].map((r) => r.channel);
  }, [rows]);
  const picked = useMemo(
    () =>
      (params.get("c") ?? defaults.join(","))
        .toLowerCase()
        .split(",")
        .filter((c, i, a) => byId.has(c) && a.indexOf(c) === i)
        .slice(0, MAX),
    [params, byId, defaults],
  );
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState(false);

  const set = (next: string[]) => {
    router.replace(`${path}?c=${next.join(",")}`, { scroll: false });
  };
  const add = (c: string) => picked.length < MAX && !picked.includes(c) && set([...picked, c]);
  const remove = (c: string) => set(picked.filter((x) => x !== c));

  const suggestions = useMemo(() => {
    const s = q.trim().toLowerCase().replace(/^@/, "");
    return rows
      .filter((r) => !picked.includes(r.channel))
      .filter((r) => !s || r.channel.includes(s) || r.title.toLowerCase().includes(s))
      .sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
      .slice(0, 8);
  }, [rows, picked, q]);

  const cols = picked.map((c) => byId.get(c)!);
  const graded = cols.filter((c) => c.score !== null);
  const leader = graded.length >= 2 ? graded.reduce((a, b) => ((b.score ?? 0) > (a.score ?? 0) ? b : a)) : null;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: the address bar still has the link */
    }
  };

  return (
    <div className="mt-8">
      <div className="rounded-lg border border-border bg-surface-1 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {cols.map((c) => (
            <motion.button
              layout
              key={c.channel}
              onClick={() => remove(c.channel)}
              className="group inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface-2 py-1 pr-3 pl-1 text-[13px] text-fg transition-colors hover:border-fg-3"
              aria-label={`Remove ${c.title}`}
            >
              <Avatar name={c.title} seed={c.channel} size={22} />
              @{c.username}
              <span className="text-fg-3 group-hover:text-fg">×</span>
            </motion.button>
          ))}
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={picked.length >= MAX ? "Four is the limit, remove one to add another" : "Search a channel to add"}
            disabled={picked.length >= MAX}
            className="min-w-[220px] flex-1 bg-transparent px-2 py-1.5 text-[14px] text-fg outline-none placeholder:text-fg-3"
            aria-label="Search channels"
          />
          {picked.length > 0 && (
            <button onClick={share} className="rounded-md border border-border px-3 py-1.5 text-[13px] text-fg-2 transition-colors hover:border-border-strong hover:text-fg">
              {copied ? "Link copied" : "Copy link"}
            </button>
          )}
        </div>
        {picked.length < MAX && (
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border pt-3">
            {suggestions.map((r) => (
              <button
                key={r.channel}
                onClick={() => {
                  add(r.channel);
                  setQ("");
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] text-fg-2 transition-colors hover:bg-surface-2 hover:text-fg"
              >
                <span className="text-fg-3">+</span> {r.title}
                {r.grade && <span className="num text-[11px] text-fg-3">{r.grade}</span>}
              </button>
            ))}
            {!suggestions.length && <span className="px-2 py-1 text-[13px] text-fg-3">No channel matches. Not tracked yet? Ask for it on the Check a channel page.</span>}
          </div>
        )}
      </div>

      {cols.length === 0 && (
        <div className="mt-6 rounded-lg border border-dashed border-border p-10 text-center text-fg-2">
          Add two or more channels to compare them.{" "}
          <button className="text-fg underline underline-offset-4" onClick={() => set(rows.filter((r) => r.rank !== null).slice(0, 3).map((r) => r.channel))}>
            Try the top three
          </button>
        </div>
      )}

      {cols.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-surface-1">
          <table className="w-full min-w-[640px] border-collapse text-[14px]">
            <thead>
              <tr>
                <th className="w-[200px] p-4 text-left align-bottom">
                  <span className="label text-fg-3">30 days</span>
                </th>
                <AnimatePresence initial={false}>
                  {cols.map((c) => {
                    const win = leader?.channel === c.channel;
                    return (
                      <motion.th
                        key={c.channel}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`relative p-4 text-left align-top font-normal ${win ? "bg-surface-2" : ""}`}
                      >
                        <span className={`label mb-2 inline-block rounded-full bg-fg px-2 py-0.5 text-[10px] text-bg ${win ? "" : "invisible"}`} aria-hidden={!win}>Best grade</span>
                        <div className="flex items-center gap-3">
                          <GradeBadge grade={gradeKey(c.grade)} score={c.score} size="md" />
                          <div className="min-w-0">
                            <Link href={`/caller/${c.channel}`} className="block truncate font-semibold text-fg hover:underline">
                              {c.title}
                            </Link>
                            <div className="truncate text-[12px] text-fg-3">
                              @{c.username}
                              {c.rank ? ` · rank #${c.rank}` : c.group === "community" ? " · community" : ""}
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 text-[12px] text-fg-3">{c.lastCallTs ? `Last call ${relTime(c.lastCallTs, now)}` : "No calls yet"}</div>
                      </motion.th>
                    );
                  })}
                </AnimatePresence>
              </tr>
            </thead>
            <tbody>
              {METRICS.map((m) => {
                const vals = cols.map((c) => c[m.key] as number | null);
                const best = bestIndex(vals, m.better);
                if (vals.every((v) => v === null) && (m.key === "postBuyUsd" || m.key === "holderGrowth")) return null;
                return (
                  <tr key={m.key} className="border-t border-border">
                    <td className="p-4 align-top">
                      <div className="text-fg-2">{m.label}</div>
                      <div className="text-[12px] text-fg-3">{m.hint}</div>
                    </td>
                    {vals.map((v, i) => (
                      <td key={cols[i].channel} className={`num p-4 align-top text-[16px] ${leader?.channel === cols[i].channel ? "bg-surface-2" : ""}`}>
                        <span className={`${m.signed ? signClass(v) : "text-fg"} ${best.includes(i) ? "font-semibold" : ""}`}>{m.fmt(v)}</span>
                        {best.includes(i) && <span className="ml-2 inline-block rounded-full border border-border-strong px-1.5 text-[10px] text-fg-2 align-middle">best</span>}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
