import Link from "next/link";
import type { ChannelDetail } from "@/lib/channel-detail";
import type { CallerRow } from "@/lib/public-types";
import { fmtPct, fmtPlainPct, fmtUsd, signClass, utcDate } from "@/lib/format";
import { StatTile } from "./StatTile";
import { TokenImg } from "./TokenImg";

/** Numbers strip, on-chain reaction, call activity, most-called tokens and post signatures. */
export function ChannelDetailPanels({ d, row }: { d: ChannelDetail; row: CallerRow }) {
  const ins = row.insights;
  const maxDay = Math.max(1, ...d.perDay.map((b) => b.calls));
  const W = 720;
  const H = 120;
  const bw = W / d.perDay.length;
  const repeats = d.tokens.filter((t) => t.count > 1);
  const shown = (repeats.length >= 3 ? repeats : d.tokens).slice(0, 8);

  return (
    <>
      <p className="label mt-6 text-fg-3">Every tracked call · last 45 days</p>
      <section className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Win rate 24h" value={fmtPlainPct(d.winRate24h)} sub="calls up after 24h" hint="Share of scored calls whose price was higher 24 hours after the post than at entry." />
        <StatTile label="Win rate 7d" value={fmtPlainPct(d.winRate7d)} sub="calls up after 7 days" hint="Share of calls whose price was higher 7 days after the post than at entry." />
        <StatTile label="Median 1h" value={<span className={signClass(d.medianR1h)}>{fmtPct(d.medianR1h)}</span>} sub="1 hour after the post" hint="The typical result one hour after a call. The median is the middle value, so one lucky call can't skew it." />
        <StatTile label="Median 24h" value={<span className={signClass(d.medianR24h)}>{fmtPct(d.medianR24h)}</span>} sub="all tracked calls" hint="The typical result one day after a call, across every tracked call, not only the scored ones." />
        <StatTile label="Median 7d" value={<span className={signClass(d.medianR7d)}>{fmtPct(d.medianR7d)}</span>} sub="finished weeks only" hint="The typical result a week after a call. Only calls whose 7 days have passed are included." />
        <StatTile
          label="Calls per week"
          value={d.callsPerWeek === null ? "–" : d.callsPerWeek.toFixed(1)}
          sub={d.repeatShare === null ? "" : `${fmtPlainPct(d.repeatShare)} of tokens called again`}
        />
      </section>

      {ins && (ins.flowCalls > 0 || ins.holderCalls > 0) && (
        <section className="mt-4 rounded-lg border border-border bg-surface-1 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="label text-fg-2">What happened on-chain after a call · 30D</h2>
            <span className="text-[12px] text-fg-3">CoinGecko trades and holders data</span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <div className="num text-[28px] font-semibold text-fg">{fmtUsd(ins.medianPostBuyUsd)}</div>
              <p className="mt-1 text-[13px] text-fg-2">
                Median bought in the token&apos;s pool in the {30} minutes after a post ({ins.flowCalls} calls).
              </p>
            </div>
            <div>
              <div className="num text-[28px] font-semibold text-fg">{ins.medianBuyLift === null ? "–" : `${ins.medianBuyLift.toFixed(1)}×`}</div>
              <p className="mt-1 text-[13px] text-fg-2">Buying in the 30 minutes after the post compared with the 30 minutes before it. Above 1× means buyers followed the call.</p>
            </div>
            <div>
              <div className={`num text-[28px] font-semibold ${signClass(ins.medianHolderGrowth7d)}`}>{fmtPct(ins.medianHolderGrowth7d)}</div>
              <p className="mt-1 text-[13px] text-fg-2">Median change in the number of holders 7 days after the call ({ins.holderCalls} calls).</p>
            </div>
          </div>
          {d.flowTotals && d.flowTotals.preBuyUsd > 0 && (
            <p className="mt-4 text-[12px] text-fg-3">
              Across {d.flowTotals.calls} calls, {fmtPlainPct((100 * d.flowTotals.preBuyUsd) / (d.flowTotals.preBuyUsd + d.flowTotals.postBuyUsd))} of the
              buying in the hour around each post happened before the post went out. Past performance, not financial advice.
            </p>
          )}
        </section>
      )}

      <section className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="rounded-lg border border-border bg-surface-1 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="label text-fg-2">Call activity · last {d.perDay.length} days</h2>
            <span className="flex gap-3 text-[12px] text-fg-3">
              <span className="flex items-center gap-1.5">
                <i className="inline-block size-2 rounded-[2px] bg-pos" /> up
              </span>
              <span className="flex items-center gap-1.5">
                <i className="inline-block size-2 rounded-[2px] bg-neg" /> down
              </span>
              <span className="flex items-center gap-1.5">
                <i className="inline-block size-2 rounded-[2px] bg-dead" /> died
              </span>
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H + 18}`} className="mt-4 h-auto w-full" role="img" aria-label="Calls per day">
            {d.perDay.map((b, i) => {
              const x = i * bw + 1;
              const w = Math.max(1, bw - 2);
              const h = (n: number) => (n / maxDay) * H;
              const other = b.calls - b.up - b.down - b.dead;
              let y = H;
              const seg = (n: number, cls: string, k: string) => {
                if (!n) return null;
                y -= h(n);
                return <rect key={k} x={x} y={y} width={w} height={h(n)} rx={1.5} className={cls} />;
              };
              return (
                <g key={b.day}>
                  <title>{`${utcDate(b.day, false)}: ${b.calls} calls`}</title>
                  <rect x={x} y={0} width={w} height={H} fill="transparent" />
                  {seg(b.up, "fill-pos", "u")}
                  {seg(b.down, "fill-neg", "d")}
                  {seg(b.dead, "fill-dead", "x")}
                  {seg(other, "fill-border-strong", "o")}
                </g>
              );
            })}
            <text x={0} y={H + 14} className="fill-fg-3 text-[10px]">
              {d.perDay.length ? utcDate(d.perDay[0].day, false) : ""}
            </text>
            <text x={W} y={H + 14} textAnchor="end" className="fill-fg-3 text-[10px]">
              today
            </text>
          </svg>
          <p className="mt-2 text-[12px] text-fg-3">One bar per day. Colour shows how the call ended (7-day result, or 24h while the week is open).</p>

          {d.perHour.some(Boolean) && (() => {
            const maxH = Math.max(...d.perHour);
            const peak = d.perHour.indexOf(maxH);
            return (
              <div className="mt-6 border-t border-border pt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="label text-fg-2">When the calls come · hour of day, UTC</h3>
                  <span className="text-[12px] text-fg-3">
                    Busiest: {String(peak).padStart(2, "0")}:00 to {String((peak + 1) % 24).padStart(2, "0")}:00 UTC
                  </span>
                </div>
                <div className="mt-3 flex h-24 items-end gap-[3px]" role="img" aria-label="Calls by hour of day">
                  {d.perHour.map((n, h) => (
                    <span key={h} title={`${String(h).padStart(2, "0")}:00 UTC: ${n} calls`} className={`flex-1 rounded-[2px] ${h === peak ? "bg-accent" : n ? "bg-fg-3/60" : "bg-surface-3"}`} style={{ height: `${n ? Math.max(6, (100 * n) / maxH) : 4}%` }} />
                  ))}
                </div>
                <div className="num mt-1.5 flex justify-between text-[10px] text-fg-3">
                  <span>00</span><span>06</span><span>12</span><span>18</span><span>23</span>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="rounded-lg border border-border bg-surface-1 p-5">
          <h2 className="label text-fg-2">{repeats.length >= 3 ? "Most-called tokens" : "Tokens called"}</h2>
          <ol className="mt-3 divide-y divide-border">
            {shown.map((t) => (
              <li key={t.mint}>
                <Link href={`/call/${t.lastSlug}`} className="flex items-center gap-3 py-2 transition-colors hover:bg-surface-2">
                  <TokenImg src={t.image} symbol={t.symbol} size={24} className="rounded-full" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-fg">${t.symbol ?? "?"}</span>
                    <span className="block text-[11px] text-fg-3">
                      {t.count > 1 ? `${t.count} calls · first ${utcDate(t.firstTs, false)}` : utcDate(t.firstTs, false)}
                    </span>
                  </span>
                  <span className={`num w-20 text-right text-[13px] font-semibold ${signClass(t.bestR24h)}`}>{fmtPct(t.bestR24h)}</span>
                  <span className={`label w-12 text-right ${t.dead ? "text-dead" : "text-fg-3"}`}>{t.dead ? "died" : t.dead === false ? "alive" : ""}</span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-[12px] text-fg-3">Best 24h result across all calls of the token. {repeats.length} tokens were called more than once.</p>
        </div>
      </section>

      {d.authors.length > 0 && (
        <section className="mt-4 rounded-lg border border-border bg-surface-1 p-5">
          <h2 className="label text-fg-2">Who posted the calls</h2>
          <p className="mt-1 text-[12px] text-fg-3">From the signature Telegram shows under signed posts. Unsigned posts are not counted.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {d.authors.slice(0, 9).map((a) => (
              <li key={a.name} className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-[13px]">
                <span className="truncate text-fg">{a.name}</span>
                <span className="num text-fg-3">
                  {a.calls} calls · <span className={signClass(a.medianR24h)}>{fmtPct(a.medianR24h)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
