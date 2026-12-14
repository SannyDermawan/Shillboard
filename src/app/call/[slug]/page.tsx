import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddressPill } from "@/components/AddressPill";
import { Attribution } from "@/components/Attribution";
import { Avatar } from "@/components/Avatar";
import { CallChart } from "@/components/CallChart";
import { GradeChip } from "@/components/GradeBadge";
import { OutcomeTag, outcomeOf } from "@/components/OutcomeTag";
import { StepKeys } from "@/components/StepKeys";
import { Moved, PlainWords } from "@/components/PlainWords";
import { Term } from "@/components/Term";
import { TokenImg } from "@/components/TokenImg";
import { getCall, getCaller, listCallSlugs } from "@/lib/data";
import { fmtPct, fmtPrice, fmtUsd, maskSignature, signClass, utcDate } from "@/lib/format";
import { gradeKey } from "@/lib/grade-style";

export const dynamicParams = false;

export function generateStaticParams() {
  return listCallSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/call/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const f = getCall(slug);
  if (!f) return {};
  const c = f.call;
  return {
    title: `$${c.symbol ?? "token"} called by ${f.callerTitle}`,
    description: `Called ${utcDate(c.ts)}. 1h ${fmtPct(c.r1h)}, 24h ${fmtPct(c.r24h)}, 7d ${fmtPct(c.r7d)}. Price data from CoinGecko on-chain.`,
  };
}

export default async function CallPage({ params }: PageProps<"/call/[slug]">) {
  const { slug } = await params;
  const f = getCall(slug);
  if (!f) notFound();
  const c = f.call;
  const caller = getCaller(c.channel);
  const siblings = caller ? [...caller.calls].sort((a, b) => a.ts - b.ts) : [];
  const idx = siblings.findIndex((x) => x.slug === c.slug);
  const prev = idx > 0 ? siblings[idx - 1] : null;
  const next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
  const o = outcomeOf(c);
  const base = c.p0Ts ?? c.ts;
  const checkpoints = [
    { key: "1h" as const, ts: base + 3600, ret: c.r1h },
    { key: "24h" as const, ts: base + 86400, ret: c.r24h },
    { key: "7d" as const, ts: base + 7 * 86400, ret: c.r7d },
  ];
  const lastClose = f.hour.length ? f.hour[f.hour.length - 1][4] : null;
  const g = gradeKey(caller?.row.stats30.grade);
  const gt = c.pool ? `https://www.geckoterminal.com/solana/pools/${c.pool}` : null;

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 sm:pt-10">
      <StepKeys prev={prev ? `/call/${prev.slug}` : null} next={next ? `/call/${next.slug}` : null} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <nav className="label flex flex-wrap gap-2 text-fg-3">
          <Link href="/leaderboard" className="hover:text-fg">
            Leaderboard
          </Link>
          <span>›</span>
          <Link href={`/caller/${c.channel}`} className="hover:text-fg">
            {f.callerTitle}
          </Link>
          <span>›</span>
          <span className="text-fg-2">
            ${c.symbol} · {utcDate(c.ts)}
          </span>
        </nav>
        {idx >= 0 && (
          <div className="flex items-center gap-1 rounded-full border border-border bg-surface-1 p-0.5 text-[13px]">
            {prev ? (
              <Link href={`/call/${prev.slug}`} className="rounded-full px-2.5 py-1 text-fg-2 hover:bg-surface-3 hover:text-fg" aria-label="Previous call">
                ‹
              </Link>
            ) : (
              <span className="px-2.5 py-1 text-fg-3/40">‹</span>
            )}
            <span className="num px-1 text-fg-2">
              Call {idx + 1} of {siblings.length}
            </span>
            {next ? (
              <Link href={`/call/${next.slug}`} className="rounded-full px-2.5 py-1 text-fg-2 hover:bg-surface-3 hover:text-fg" aria-label="Next call">
                ›
              </Link>
            ) : (
              <span className="px-2.5 py-1 text-fg-3/40">›</span>
            )}
          </div>
        )}
      </div>

      <PlainWords className="mb-4">
        {f.callerTitle} posted {c.symbol ? `$${c.symbol}` : "this token"} on {utcDate(c.ts, false)}. Compared with the <Term k="entry">price in the first minute</Term> after the post,
        it was <Moved v={c.r1h} /> after 1 hour, <Moved v={c.r24h} /> after a day and{" "}
        {c.r7d == null ? <span className="text-fg-3">still waiting for its 7-day check</span> : <><Moved v={c.r7d} /> after a week</>}
        {c.dead ? (
          <>
            , and by then the token was <Term k="dead">dead</Term>
          </>
        ) : null}
        . This call counts toward the channel&apos;s grade the same way as every other.
      </PlainWords>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <CallChart hour={f.hour} minute={f.minute} callTs={c.ts} p0={c.p0} p0Ts={c.p0Ts} checkpoints={checkpoints} dead={c.dead} />
          <p className="mt-2 text-[12px] text-fg-3">
            Chart: 1-minute candles around the entry, hourly after, from the token&apos;s pool on CoinGecko on-chain. The 1h, 24h and 7d dots use exact 1-minute
            prices.
          </p>

          <figure className="mt-6 rounded-lg border border-border bg-surface-1 p-5">
            <figcaption className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2.5">
                <Avatar name={f.callerTitle} seed={c.channel} size={28} />
                <span className="text-[14px] font-semibold text-fg">{f.callerTitle}</span>
                <span className="num text-[12px] text-fg-3">{utcDate(c.ts)}</span>
              </span>
              <a href={c.url} target="_blank" rel="noreferrer" className="text-[13px] text-accent hover:text-accent-hover">
                Open in Telegram ↗
              </a>
            </figcaption>
            <blockquote className="mt-4 rounded-lg border-l-2 border-accent bg-surface-2 px-4 py-3 text-[14px] leading-relaxed whitespace-pre-line text-fg-2">
              {c.excerpt}
            </blockquote>
            <p className="mt-3 text-[12px] text-fg-3">Excerpt of the public message. The full post is on Telegram.</p>
          </figure>

          {(c.flow || (c.holders && (c.holders.atCall !== null || c.holders.after7d !== null))) && (
            <div className="mt-6 rounded-lg border border-border bg-surface-1 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="label text-fg-2">Market reaction around the post</h2>
                <span className="text-[12px] text-fg-3">CoinGecko on-chain trades and holders</span>
              </div>
              {c.flow && (
                <>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {[
                      ["30 min before", c.flow.preBuyUsd, c.flow.preSellUsd, c.flow.preBuyers],
                      ["30 min after", c.flow.postBuyUsd, c.flow.postSellUsd, c.flow.postBuyers],
                    ].map(([label, buy, sell, buyers]) => (
                      <div key={String(label)} className="rounded-md border border-border p-3">
                        <div className="label text-fg-3">{label}</div>
                        <div className="num mt-1.5 text-[18px] font-semibold text-pos">{fmtUsd(Number(buy))} bought</div>
                        <div className="num text-[13px] text-neg">{fmtUsd(Number(sell))} sold</div>
                        <div className="mt-1 text-[12px] text-fg-3">{Number(buyers)} buying wallets</div>
                      </div>
                    ))}
                  </div>
                  {(() => {
                    const tot = c.flow.preBuyUsd + c.flow.postBuyUsd || 1;
                    const pre = (100 * c.flow.preBuyUsd) / tot;
                    return (
                      <div className="mt-4">
                        <div className="flex h-2 overflow-hidden rounded-full bg-surface-3" aria-hidden>
                          <span className="bg-fg-3" style={{ width: `${pre}%` }} />
                          <span className="bg-pos" style={{ width: `${100 - pre}%` }} />
                        </div>
                        <p className="mt-2 text-[12px] text-fg-3">
                          {Math.round(pre)}% of the buying in this hour happened before the post, {Math.round(100 - pre)}% after it.
                          {c.flow.truncated ? " Very busy pool: only the first trades of the window were counted." : ""}
                        </p>
                      </div>
                    );
                  })()}
                </>
              )}
              {c.holders && (c.holders.atCall !== null || c.holders.after7d !== null) && (
                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4 text-center">
                  <div>
                    <div className="label text-fg-3">Holders at call</div>
                    <div className="num mt-1 text-[16px] font-semibold text-fg">{c.holders.atCall?.toLocaleString("en-US") ?? "–"}</div>
                  </div>
                  <div>
                    <div className="label text-fg-3">7 days later</div>
                    <div className="num mt-1 text-[16px] font-semibold text-fg">{c.holders.after7d?.toLocaleString("en-US") ?? "–"}</div>
                  </div>
                  <div>
                    <div className="label text-fg-3">Change</div>
                    <div className={`num mt-1 text-[16px] font-semibold ${signClass(c.holders.growth7dPct)}`}>{fmtPct(c.holders.growth7dPct)}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {f.alsoCalledBy.length > 0 && (
            <div className="mt-6 rounded-lg border border-border bg-surface-1 p-5">
              <h2 className="label text-fg-2">Also called within 7 days by</h2>
              <ul className="mt-3 divide-y divide-border">
                {f.alsoCalledBy.map((a) => (
                  <li key={a.callSlug}>
                    <Link href={`/call/${a.callSlug}`} className="flex items-center gap-3 py-2 text-[14px] hover:text-accent">
                      <span className="font-mono text-fg">@{a.channel}</span>
                      <span className="num text-[12px] text-fg-3">{utcDate(a.ts)}</span>
                      <span className="ml-auto text-[12px] text-fg-3">{a.ts < c.ts ? "earlier" : "later"} →</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-3 lg:sticky lg:top-[76px] lg:self-start">
          <div className="rounded-lg border border-border bg-surface-1 p-4">
            <div className="flex items-center gap-3">
              <TokenImg src={c.image} symbol={c.symbol} size={40} className="rounded-md" />
              <div className="min-w-0">
                <div className="truncate text-[18px] font-semibold text-fg">${c.symbol ?? "?"}</div>
                <div className="truncate text-[13px] text-fg-3">{c.name}</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <AddressPill address={c.mint} href={`https://solscan.io/token/${c.mint}`} label="CA" />
              {c.pool && <AddressPill address={c.pool} href={gt ?? undefined} label="Pool" />}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              ["Entry price", fmtPrice(c.p0), c.p0Ts ? `${Math.round((c.p0Ts - c.ts) / 60) + 1} min after post` : "no candle within 10 min"],
              ["Peak 7d", <span key="p" className={signClass(c.peak7d)}>{fmtPct(c.peak7d)}</span>, "peak, not achievable"],
              ["Liquidity", fmtUsd(c.liquidityUsd), c.liquidityKind === "at_call" ? "at call" : c.liquidityKind === "at_window_close" ? "at day 7" : "latest"],
              ["Last price", fmtPrice(lastClose), "end of chart window"],
            ].map(([l, v, s]) => (
              <div key={String(l)} className="rounded-md border border-border bg-surface-1 p-3">
                <div className="label text-fg-3">{l}</div>
                <div className="num mt-1.5 text-[16px] font-semibold text-fg">{v}</div>
                <div className="mt-0.5 text-[11.5px] text-fg-3">{s}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 overflow-hidden rounded-md border border-border bg-surface-1">
            {checkpoints.map((k) => (
              <div key={k.key} className={`border-r border-border p-3 text-center last:border-r-0 ${k.key === "24h" ? "bg-surface-3" : ""}`} title={k.key === "24h" ? "Used for the grade" : undefined}>
                <div className={`label ${k.key === "24h" ? "text-fg" : "text-fg-3"}`}>{k.key.toUpperCase()}</div>
                <div className={`num mt-1 text-[15px] font-semibold ${signClass(k.ret)}`}>{fmtPct(k.ret)}</div>
              </div>
            ))}
          </div>

          <div className="rounded-md border border-border bg-surface-1 p-4">
            <div className="flex items-center justify-between">
              <span className="label text-fg-3">Outcome</span>
              <OutcomeTag outcome={o} large />
            </div>
            <ul className="mt-3 space-y-1.5 text-[13px] text-fg-2">
              <li>{c.r24h !== null ? "✓" : "–"} Counts toward median 24h return</li>
              <li>
                {c.r7d === null ? "–" : c.r7d > 0 ? "✓" : "✕"} Up after 7 days
              </li>
              <li>
                {c.dead === null ? "– Death check runs when the 7-day window closes" : c.dead ? `✕ Died (${c.deadReason === "both" ? "low liquidity and volume" : c.deadReason === "liquidity" ? "liquidity under $10K" : "under $1K traded in 48h"})` : "✓ Still alive at day 7"}
              </li>
              {c.follow100 !== null && <li>$100 followed at entry ≈ {fmtUsd(c.follow100)} after 24h, fees and price impact included</li>}
            </ul>
          </div>

          {caller && (
            <Link href={`/caller/${c.channel}`} className="flex items-center gap-3 rounded-md border border-border bg-surface-1 p-4 transition-colors hover:border-border-strong">
              <Avatar name={f.callerTitle} seed={c.channel} size={32} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-fg">{f.callerTitle}</span>
                <span className="block text-[12px] text-fg-3">{c.author ? `Signed by ${maskSignature(c.author)} · ` : ""}Caller&apos;s 30-day grade</span>
              </span>
              <GradeChip grade={g} />
            </Link>
          )}

          <details className="rounded-md border border-border bg-surface-1 p-4 text-[12px] text-fg-3">
            <summary className="label cursor-pointer text-fg-3 hover:text-fg">Data sources ({f.source.length})</summary>
            <ul className="mt-2 space-y-1 font-mono break-all">
              {f.source.map((s) => (
                <li key={s.endpoint}>{s.endpoint.replace(/before_timestamp=\d+&?/, "")}</li>
              ))}
            </ul>
            {gt && (
              <a href={gt} target="_blank" rel="noreferrer" className="mt-2 inline-block text-accent hover:text-accent-hover">
                Compare on GeckoTerminal ↗
              </a>
            )}
          </details>
        </aside>
      </div>
      <Attribution className="mt-8" />
    </div>
  );
}
