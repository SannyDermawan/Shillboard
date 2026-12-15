import Link from "next/link";
import { getMeta, getSnapshot } from "@/lib/data";
import { utcDate } from "@/lib/format";
import { Mark } from "./Mark";

const REPO = "https://github.com/SannyDermawan/Shillboard";

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Product",
    links: [
      ["Leaderboard", "/leaderboard"],
      ["Compare channels", "/compare"],
      ["Methodology", "/methodology"],
      ["FAQ", "/faq"],
      ["Data audit", "/audit"],
      ["Verify on Solana", "/verify"],
    ],
  },
  {
    title: "Developers",
    links: [
      ["API reference", "/api-docs"],
      ["Source code", REPO],
      ["Report an issue", `${REPO}/issues`],
    ],
  },
  {
    title: "Channels",
    links: [
      ["Check a channel", "/check"],
      ["For channels", "/for-channels"],
      ["Request a correction", "/for-channels#corrections"],
      ["Pro waitlist", "/pro"],
    ],
  },
];

function FLink({ label, href }: { label: string; href: string }) {
  const cls = "group inline-flex items-center gap-1 text-[14px] text-fg-2 transition-colors duration-200 hover:text-fg";
  const arrow = <span className="translate-x-[-2px] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">↗</span>;
  return href.startsWith("http") ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {label}
      {arrow}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {label}
    </Link>
  );
}

export function Footer() {
  const meta = getMeta();
  const snap = getSnapshot();
  const year = meta.generatedAtTs ? new Date(meta.generatedAtTs * 1000).getUTCFullYear() : 2026;
  return (
    <footer className="mt-28 border-t border-border bg-[linear-gradient(to_bottom,#0e0e0e,#0a0a0a)]">
      <div className="mx-auto max-w-[1200px] px-4 pt-14 pb-8 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-[340px]">
            <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Shillboard home">
              <Mark size={30} />
              <span className="text-[18px] font-bold tracking-[-0.045em]">Shillboard</span>
            </Link>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface-1 py-1 pr-3 pl-2 text-[12px] text-fg-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-pos/60 motion-reduce:animate-none" />
                <span className="relative h-2 w-2 rounded-full bg-pos" />
              </span>
              Refreshed twice a day, anchored on Solana
            </div>
            <p className="mt-4 text-[14px] leading-relaxed text-fg-2">
              Report cards for public Solana Telegram callers, measured on on-chain prices at 1 hour, 24 hours and 7 days. Dead tokens included.
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border text-[12px]">
              <div className="bg-surface-1 px-3 py-2.5">
                <dt className="label text-fg-3">Last refresh</dt>
                <dd className="num mt-1 text-fg">{meta.generatedAtTs ? utcDate(meta.generatedAtTs, false) : "–"}</dd>
              </div>
              <div className="bg-surface-1 px-3 py-2.5">
                <dt className="label text-fg-3">Methodology</dt>
                <dd className="num mt-1 text-fg">v{meta.methodologyVersion}</dd>
              </div>
              <div className="col-span-2 bg-surface-1 px-3 py-2.5">
                <dt className="label text-fg-3">Snapshot root</dt>
                <dd className="num mt-1 truncate text-fg-2">{snap?.root ?? "pending first run"}</dd>
              </div>
            </dl>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h3 className="label text-fg-3">{c.title}</h3>
              <ul className="mt-4 space-y-3">
                {c.links.map(([l, h]) => (
                  <li key={h}>
                    <FLink label={l} href={h} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-6 md:flex-row md:items-start md:justify-between">
          <p className="max-w-[640px] text-[12px] leading-relaxed text-fg-3">
            Data provided by{" "}
            <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer" className="text-fg-2 underline decoration-border-strong underline-offset-2 hover:text-fg">
              CoinGecko
            </a>
            . On-chain data provided by{" "}
            <a href="https://www.geckoterminal.com" target="_blank" rel="noreferrer" className="text-fg-2 underline decoration-border-strong underline-offset-2 hover:text-fg">
              GeckoTerminal
            </a>
            . Calls are read from public Telegram channels. Shillboard shows measured outcomes of public posts and does not judge intent. Past performance, not
            financial advice.
          </p>
          <div className="flex shrink-0 items-center gap-4 text-[12px] text-fg-3">
            <span>© {year} Shillboard</span>
            <span className="h-3 w-px bg-border-strong" />
            <a href="#top" className="group inline-flex items-center gap-1 transition-colors hover:text-fg">
              Back to top <span className="transition-transform duration-200 group-hover:-translate-y-0.5">↑</span>
            </a>
          </div>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none overflow-hidden select-none">
        <div className="mx-auto max-w-[1200px] px-4 pb-6 sm:px-6">
          <div className="bg-[linear-gradient(to_bottom,#262626,#0f0f0f_90%)] bg-clip-text text-center text-[clamp(64px,16.5vw,212px)] leading-[0.95] font-semibold tracking-[-0.065em] text-transparent">
            Shillboard
          </div>
        </div>
      </div>
    </footer>
  );
}
