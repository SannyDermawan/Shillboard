import type { Metadata } from "next";
import Link from "next/link";
import { getAudit } from "@/lib/data";
import { fmtPct, fmtPrice, utcDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Audit",
  description: "Twenty random calls, recomputed from scratch through GeckoTerminal's public API.",
};

const TONE = { match: "text-pos", mismatch: "text-neg", no_candle: "text-warn", error: "text-fg-3" } as const;
const LABEL = { match: "✓ match", mismatch: "✕ differs", no_candle: "– no candle", error: "– error" } as const;

export default function AuditPage() {
  const a = getAudit();
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6">
      <header className="max-w-[760px]">
        <div className="label text-accent">Audit</div>
        <h1 className="mt-3 text-[40px] font-semibold leading-[1.05] tracking-tight text-fg sm:text-[52px]">Twenty calls, checked twice.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">
          After every data refresh a separate job picks 20 random scored calls and recomputes the entry price and the 24h return from scratch,
          through GeckoTerminal&apos;s free public API with no cache. That path shares nothing with the pipeline&apos;s CoinGecko Pro requests, so it
          catches mistakes in our timing, caching and math. It cannot catch a wrong price in the on-chain source both read from.
        </p>
      </header>

      {!a ? (
        <p className="mt-10 rounded-xl border border-border bg-surface-1 p-6 text-fg-3">The first audit runs after the next data refresh.</p>
      ) : (
        <>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface-1 p-5">
              <div className="label text-fg-3">Matched</div>
              <div className="num mt-2 text-[32px] text-fg">
                {a.matches}
                <span className="text-fg-3">/{a.sampled}</span>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface-1 p-5">
              <div className="label text-fg-3">Tolerance</div>
              <div className="mt-2 text-[15px] text-fg-2">
                Entry price within {a.tolerance.p0Pct}%, 24h return within {a.tolerance.r24hPp} point
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface-1 p-5">
              <div className="label text-fg-3">Ran</div>
              <div className="num mt-2 text-[15px] text-fg-2">{utcDate(Date.parse(a.ranAt) / 1000)}</div>
              <div className="mt-1 text-[12px] text-fg-3">sample seed {a.seed}</div>
            </div>
          </div>
          <div className="mt-6 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[820px] text-[13px]">
              <thead className="bg-surface-1 text-left">
                <tr className="label text-fg-3">
                  <th className="px-4 py-3 font-normal">Call</th>
                  <th className="px-4 py-3 text-right font-normal">Our entry</th>
                  <th className="px-4 py-3 text-right font-normal">Re-fetched</th>
                  <th className="px-4 py-3 text-right font-normal">Our 24h</th>
                  <th className="px-4 py-3 text-right font-normal">Re-fetched</th>
                  <th className="px-4 py-3 font-normal">Result</th>
                </tr>
              </thead>
              <tbody>
                {a.rows.map((r) => (
                  <tr key={r.slug} className="border-t border-border bg-bg transition-colors hover:bg-surface-1">
                    <td className="px-4 py-3">
                      <Link href={`/call/${r.slug}`} className="text-fg hover:text-accent">
                        ${r.symbol ?? "?"}
                      </Link>
                      <span className="ml-2 font-mono text-[11.5px] text-fg-3">@{r.channel}</span>
                    </td>
                    <td className="num px-4 py-3 text-right text-fg-2">{fmtPrice(r.ours.p0)}</td>
                    <td className="num px-4 py-3 text-right text-fg-2">{r.theirs?.p0 != null ? fmtPrice(r.theirs.p0) : "–"}</td>
                    <td className="num px-4 py-3 text-right text-fg-2">{fmtPct(r.ours.r24h)}</td>
                    <td className="num px-4 py-3 text-right text-fg-2">{r.theirs?.r24h != null ? fmtPct(r.theirs.r24h) : "–"}</td>
                    <td className={`px-4 py-3 ${TONE[r.result]}`}>
                      <a href={r.geckoterminal} target="_blank" rel="noreferrer" className="hover:underline">
                        {LABEL[r.result]} ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
