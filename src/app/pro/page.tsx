import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Pro and business model",
  description:
    "How Shillboard pays for itself: free grades for everyone, paid alerts for traders, a verified badge for channel owners, and a data API for apps. Waitlist only.",
};

type Plan = {
  name: string;
  who: string;
  price: string;
  note: string;
  hot?: boolean;
  features: string[];
  cta: string;
  href: string;
};

const PLANS: Plan[] = [
  {
    name: "Free",
    who: "Everyone",
    price: "$0",
    note: "forever",
    features: ["Full leaderboard, grades A to F", "Every channel and call page", "Compare channels side by side", "Read-only JSON API", "On-chain verification"],
    cta: "Open the leaderboard",
    href: "/leaderboard",
  },
  {
    name: "Trader",
    who: "People who follow callers",
    price: "$9",
    note: "per month",
    hot: true,
    features: [
      "Alert when a followed channel posts a call",
      "The channel's grade and past results inside every alert",
      "Watchlists and weekly digest",
      "CSV export of any channel",
    ],
    cta: "Join the waitlist",
    href: "#waitlist",
  },
  {
    name: "Verified channel",
    who: "Channel owners",
    price: "$29",
    note: "per month",
    features: [
      "Verified owner badge (proves identity, never changes the grade)",
      "Embeddable live grade card for the channel bio",
      "Monthly performance report",
      "Right-of-reply note on the channel page",
    ],
    cta: "Join the waitlist",
    href: "#waitlist",
  },
  {
    name: "Data API",
    who: "Bots, wallets, launchpads",
    price: "From $199",
    note: "per month",
    features: [
      "Webhooks for new calls and grade changes",
      "Full call history and snapshots",
      "Higher refresh rate and SLA",
      "Commercial licence to show grades in your app",
    ],
    cta: "Talk to us",
    href: "#waitlist",
  },
];

const PAYERS = [
  {
    title: "Traders",
    pays: "Trader plan",
    why: "They already follow dozens of calling channels and act within minutes. A grade next to each new call saves them from the channels whose tokens mostly die.",
  },
  {
    title: "Channel owners",
    pays: "Verified channel",
    why: "A good grade is marketing they cannot fake. The badge proves the account really belongs to them and lets them show a live grade card. The grade itself is the same for everyone.",
  },
  {
    title: "Trading bots and wallets",
    pays: "Data API",
    why: "Telegram trading bots and wallets show calls to their users. A caller reputation score next to a buy button is a safety feature they can add with one API call.",
  },
  {
    title: "Launchpads and research desks",
    pays: "Data API, custom",
    why: "Launchpads want to know which promoters bring lasting buyers. Research desks want clean, timestamped call data with prices already matched.",
  },
];

/** Illustrative only: assumptions, not traction. */
const SCENARIO = [
  { line: "Trader plan", count: 1000, unit: "subscribers", price: 9 },
  { line: "Verified channel", count: 100, unit: "channels", price: 29 },
  { line: "Data API", count: 10, unit: "customers", price: 199 },
];
const MRR = SCENARIO.reduce((s, r) => s + r.count * r.price, 0);

export default function Pro() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6">
      <header className="mx-auto max-w-[760px] text-center">
        <div className="label text-fg-3">Pro and business model · preview</div>
        <h1 className="mt-3 text-[40px] font-semibold leading-[1.05] tracking-tight text-fg sm:text-[52px]">Grades stay free. The tools around them pay.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">
          Anyone can read every grade, call and chart for free. Money comes from people who need more: alerts for traders, a verified badge for channel owners and a
          data feed for apps. Nothing here is on sale yet and nothing on this page takes payment.
        </p>
      </header>

      <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.06} className="h-full">
            <div
              className={`group relative flex h-full flex-col rounded-xl border bg-surface-1 p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 ${
                p.hot ? "border-accent shadow-glow-accent" : "border-border hover:border-border-strong"
              }`}
            >
              {p.hot && <span className="label absolute -top-2.5 left-6 rounded-full bg-accent px-2 py-0.5 text-bg">Most asked for</span>}
              <div className="text-[15px] font-medium text-fg">{p.name}</div>
              <div className="mt-1 text-[13px] text-fg-3">{p.who}</div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="num text-[40px] leading-none text-fg">{p.price}</span>
                <span className="text-[13px] text-fg-3">{p.note}</span>
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-[14px] text-fg-2">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="text-pos">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={p.href}
                className={`mt-8 inline-flex h-10 items-center justify-center rounded-full text-[14px] font-medium transition-colors ${
                  p.hot ? "bg-accent text-bg hover:bg-accent-hover" : "border border-border-strong text-fg hover:bg-surface-2"
                }`}
              >
                {p.cta}
              </Link>
            </div>
          </Reveal>
        ))}
      </div>

      <section id="who-pays" className="mt-20 scroll-mt-24">
        <div className="max-w-[720px]">
          <div className="label text-fg-3">Who pays and why</div>
          <h2 className="mt-2 text-[30px] font-semibold leading-tight tracking-tight text-fg sm:text-[36px]">Four buyers, one dataset.</h2>
          <p className="mt-3 text-[16px] text-fg-2">
            The expensive part, reading channels and matching every call to on-chain prices, is done once. Each buyer gets a different view of the same data.
          </p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {PAYERS.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.05} className="h-full">
              <div className="flex h-full flex-col rounded-xl border border-border bg-surface-1 p-6 transition-colors hover:border-border-strong">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[18px] font-semibold text-fg">{p.title}</h3>
                  <span className="label rounded-full border border-border px-2.5 py-1 text-fg-2">{p.pays}</span>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-fg-2">{p.why}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="numbers" className="mt-20 grid scroll-mt-24 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <div className="label text-fg-3">Rough numbers</div>
          <h2 className="mt-2 text-[30px] font-semibold leading-tight tracking-tight text-fg sm:text-[36px]">Small, cheap to run, profitable early.</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-fg-2">
            The site is static and the pipeline runs on GitHub Actions, so hosting costs almost nothing. The main running cost is the CoinGecko API plan. That means a
            few hundred paying users cover the costs.
          </p>
          <p className="mt-3 text-[14px] text-fg-3">The table is a scenario with assumed numbers, not traction. Shillboard has no paying users today.</p>
        </div>
        <div className="rounded-xl border border-border bg-surface-1 p-6">
          <div className="label mb-4 text-fg-3">Example scenario · assumptions</div>
          <table className="w-full text-[14px]">
            <thead>
              <tr className="label text-left text-fg-3">
                <th className="pb-3 font-normal">Line</th>
                <th className="pb-3 text-right font-normal">Assumed buyers</th>
                <th className="pb-3 text-right font-normal">Price</th>
                <th className="pb-3 text-right font-normal">Per month</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SCENARIO.map((r) => (
                <tr key={r.line}>
                  <td className="py-3 text-fg">{r.line}</td>
                  <td className="num py-3 text-right text-fg-2">
                    {r.count.toLocaleString("en-US")} {r.unit}
                  </td>
                  <td className="num py-3 text-right text-fg-2">${r.price}</td>
                  <td className="num py-3 text-right text-fg">${(r.count * r.price).toLocaleString("en-US")}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border-strong">
                <td className="pt-3 font-semibold text-fg" colSpan={3}>
                  Monthly revenue in this scenario
                </td>
                <td className="num pt-3 text-right text-[18px] font-semibold text-fg">${MRR.toLocaleString("en-US")}</td>
              </tr>
            </tfoot>
          </table>
          <p className="mt-4 text-[13px] text-fg-3">
            Growth path: start with Indonesian and English Solana channels, add more chains and languages with the same pipeline, then sell the API to bots and
            launchpads that already have the users.
          </p>
        </div>
      </section>

      <section className="mt-20 rounded-xl border border-border bg-surface-1 p-6 sm:p-8">
        <div className="label text-fg-3">Rules that keep it honest</div>
        <ul className="mt-4 grid gap-4 text-[15px] text-fg-2 md:grid-cols-3">
          <li>
            <span className="font-semibold text-fg">Grades are never for sale.</span> The badge proves who owns a channel. It does not move the score by a single point.
          </li>
          <li>
            <span className="font-semibold text-fg">Same data for everyone.</span> Paying users get speed and convenience, not different grades or hidden calls.
          </li>
          <li>
            <span className="font-semibold text-fg">Every leaderboard is anchored.</span> Snapshot roots are written to Solana, so a quiet edit after payment would be
            visible.
          </li>
        </ul>
      </section>

      <section id="waitlist" className="mx-auto mt-16 max-w-[720px] scroll-mt-24 rounded-xl border border-border bg-surface-1 p-6 text-center">
        <h2 className="text-[20px] font-semibold text-fg">Want one of these plans?</h2>
        <p className="mt-2 text-[15px] text-fg-2">
          Open an issue titled &ldquo;Pro waitlist&rdquo; and say which plan. We will build the plans people ask for first. No payment is taken.
        </p>
        <a
          href="https://github.com/SannyDermawan/Shillboard/issues/new?title=Pro%20waitlist&body=Plan%3A%20Trader%20%2F%20Verified%20channel%20%2F%20Data%20API"
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex h-10 items-center rounded-full bg-accent px-5 text-[14px] font-medium text-bg hover:bg-accent-hover"
        >
          Add me to the waitlist ↗
        </a>
      </section>

      <section className="mx-auto mt-16 max-w-[720px]">
        <h2 className="mb-5 text-[22px] font-semibold text-fg">Questions</h2>
        <Faq
          items={[
            { q: "Will grades ever be paid?", a: "No. Grades, channel pages, compare and the API stay free. Paid plans add alerts, exports, badges and commercial data access around the same public data." },
            {
              q: "Can a channel pay for a better grade?",
              a: "No. Grades come from fixed code and public prices, and every leaderboard is anchored on Solana so changes would show. The verified badge only proves ownership. See the independence policy on the For channels page.",
            },
            {
              q: "Why would a bot or wallet pay?",
              a: "Their users already buy tokens straight from Telegram calls. Showing the caller's track record next to the buy button is a cheap safety feature, and our data is already matched to on-chain prices.",
            },
            { q: "Is this financial advice?", a: "No. Shillboard describes how past calls performed. It does not recommend any token or caller." },
          ]}
        />
      </section>
    </div>
  );
}
