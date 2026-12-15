"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { PublicCall } from "@/lib/public-types";
import { fmtPct, signClass, utcDate } from "@/lib/format";
import { OutcomeTag, outcomeOf, type Outcome } from "./OutcomeTag";
import { SegmentedControl } from "./SegmentedControl";
import { TokenImg } from "./TokenImg";

type F = "all" | "up" | "down" | "died";
type SortKey = "ts" | "r1h" | "r24h" | "r7d" | "peak7d";
const TINT: Partial<Record<Outcome, string>> = { UP: "bg-pos/[0.035]", DOWN: "bg-neg/[0.035]", DIED: "bg-dead/[0.05]" };
const PAGE = 25;

function TokenIcon({ c }: { c: PublicCall }) {
  return <TokenImg src={c.image} symbol={c.symbol} size={24} className="rounded-xs" />;
}

export function CallsTable({ calls }: { calls: PublicCall[] }) {
  const [f, setF] = useState<F>("all");
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<{ k: SortKey; desc: boolean }>({ k: "ts", desc: true });
  const [q, setQ] = useState("");
  const counts = useMemo(() => {
    const o = calls.map(outcomeOf);
    return { all: calls.length, up: o.filter((x) => x === "UP").length, down: o.filter((x) => x === "DOWN").length, died: o.filter((x) => x === "DIED").length };
  }, [calls]);
  const rows = useMemo(() => {
    const m: Record<F, (o: Outcome) => boolean> = { all: () => true, up: (o) => o === "UP", down: (o) => o === "DOWN", died: (o) => o === "DIED" };
    const needle = q.trim().toLowerCase().replace(/^\$/, "");
    const list = calls.filter((c) => m[f](outcomeOf(c)) && (!needle || (c.symbol ?? "").toLowerCase().includes(needle) || (c.name ?? "").toLowerCase().includes(needle) || c.mint.toLowerCase() === needle));
    const v = (c: PublicCall) => (c[sort.k] as number | null) ?? null;
    return [...list].sort((a, b) => {
      const x = v(a);
      const y = v(b);
      if (x === null && y === null) return b.ts - a.ts;
      if (x === null) return 1;
      if (y === null) return -1;
      return sort.desc ? y - x : x - y;
    });
  }, [calls, f, q, sort]);
  const Th = ({ k, label, right = true }: { k: SortKey; label: string; right?: boolean }) => (
    <th className={`px-2 py-2.5 font-medium ${right ? "text-right" : ""}`} aria-sort={sort.k === k ? (sort.desc ? "descending" : "ascending") : "none"}>
      <button
        type="button"
        onClick={() => {
          setSort((s) => (s.k === k ? { k, desc: !s.desc } : { k, desc: true }));
          setPage(0);
        }}
        className={`label inline-flex items-center gap-1 transition-colors hover:text-fg ${sort.k === k ? "text-fg" : ""}`}
      >
        {label}
        <span aria-hidden className="text-[9px]">{sort.k === k ? (sort.desc ? "▼" : "▲") : "↕"}</span>
      </button>
    </th>
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const view = rows.slice(page * PAGE, page * PAGE + PAGE);

  return (
    <div className="rounded-lg border border-border bg-surface-1">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 className="label text-fg-2">Every call · evidence</h2>
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          placeholder="Filter by token"
          aria-label="Filter calls by token"
          className="h-8 w-40 rounded-full border border-border bg-surface-2 px-3 text-[13px] text-fg placeholder:text-fg-3 focus:border-border-strong focus:outline-none sm:ml-auto sm:w-48"
        />
        <SegmentedControl
          id="calls-filter"
          value={f}
          onChange={(v) => {
            setF(v);
            setPage(0);
          }}
          options={[
            { value: "all", label: `All ${counts.all}` },
            { value: "up", label: `Up ${counts.up}` },
            { value: "down", label: `Down ${counts.down}` },
            { value: "died", label: `Died ${counts.died}` },
          ]}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-[13px]">
          <thead>
            <tr className="label text-left text-fg-3">
              <th className="px-4 py-2.5 font-medium" aria-sort={sort.k === "ts" ? (sort.desc ? "descending" : "ascending") : "none"}>
                <button type="button" onClick={() => setSort((s) => (s.k === "ts" ? { k: "ts", desc: !s.desc } : { k: "ts", desc: true }))} className={`label inline-flex items-center gap-1 hover:text-fg ${sort.k === "ts" ? "text-fg" : ""}`}>
                  Called <span aria-hidden className="text-[9px]">{sort.k === "ts" ? (sort.desc ? "▼" : "▲") : "↕"}</span>
                </button>
              </th>
              <th className="px-2 py-2.5 font-medium">Token</th>
              <Th k="r1h" label="1h" />
              <Th k="r24h" label="24h" />
              <Th k="r7d" label="7d" />
              <Th k="peak7d" label="Peak 7d" />
              <th className="px-2 py-2.5 font-medium">Outcome</th>
              <th className="px-2 py-2.5 font-medium">Message</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {view.map((c) => {
              const o = outcomeOf(c);
              return (
                <tr key={c.id} className={`group border-t border-border transition-colors duration-200 hover:bg-surface-2 ${TINT[o] ?? ""}`}>
                  <td className="num px-4 py-2.5 whitespace-nowrap text-fg-2" title={utcDate(c.ts)}>
                    {utcDate(c.ts).replace(/, \d{4}/, "")}
                  </td>
                  <td className="px-2 py-2.5">
                    <Link href={`/call/${c.slug}`} className="flex items-center gap-2">
                      <TokenIcon c={c} />
                      <span className="max-w-[120px] truncate font-semibold text-fg">${c.symbol ?? c.mint.slice(0, 4)}</span>
                    </Link>
                  </td>
                  <td className={`num px-2 py-2.5 text-right ${signClass(c.r1h)}`}>{fmtPct(c.r1h)}</td>
                  <td className={`num px-2 py-2.5 text-right font-semibold ${signClass(c.r24h)}`}>{fmtPct(c.r24h)}</td>
                  <td className={`num px-2 py-2.5 text-right ${signClass(c.r7d)}`}>{fmtPct(c.r7d)}</td>
                  <td className="num px-2 py-2.5 text-right text-fg-3" title="Highest price within 7 days. Not achievable in practice.">
                    {fmtPct(c.peak7d)}
                  </td>
                  <td className="px-2 py-2.5">
                    <OutcomeTag outcome={o} />
                  </td>
                  <td className="max-w-[260px] truncate px-2 py-2.5 text-fg-3" title={c.excerpt}>
                    {c.excerpt}
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <Link href={`/call/${c.slug}`} className="text-[12px] text-fg-3 transition-colors group-hover:text-accent">
                      Evidence →
                    </Link>
                  </td>
                </tr>
              );
            })}
            {view.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-fg-3">
                  No calls in this group.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[13px] text-fg-2">
          <span className="num">
            {page * PAGE + 1}–{Math.min(rows.length, (page + 1) * PAGE)} of {rows.length}
          </span>
          <span className="flex gap-1">
            <button type="button" disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded-sm border border-border px-3 py-1 enabled:hover:border-border-strong disabled:opacity-40">
              ← Prev
            </button>
            <button type="button" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)} className="rounded-sm border border-border px-3 py-1 enabled:hover:border-border-strong disabled:opacity-40">
              Next →
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
