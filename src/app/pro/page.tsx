import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Pro",
  description: "Alerts when a caller you follow posts, with the caller's grade attached. Preview.",
};

const PLANS = [
  {
    name: "Free",
    price: "$0",
    note: "forever",
    features: ["Full leaderboard and grades", "Every caller and call page", "Read-only JSON API", "On-chain verification"],
    cta: "Open the leaderboard",
    href: "/leaderboard",
  },
  {
    name: "Pro",
    price: "$9",
    note: "per month",
    hot: true,
    features: ["Alerts when a followed caller posts", "Caller grade and past results in every alert", "CSV export of any caller", "Custom watchlists"],
    cta: "Join the waitlist",
    href: "#waitlist",
  },
  {
    name: "Data",
    price: "$49",
    note: "per month",
    features: ["Webhooks for new calls", "Higher refresh rate", "Historical snapshots", "Commercial use"],
    cta: "Join the waitlist",
    href: "#waitlist",
  },
];

export default function Pro() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6">
      <header className="mx-auto max-w-[720px] text-center">
        <div className="label text-accent">Pro · preview</div>
        <h1 className="mt-3 text-[40px] font-semibold leading-[1.05] tracking-tight text-fg sm:text-[52px]">Know who is calling before you click.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">
          Shillboard is free to read. Pro is a planned add-on for people who follow many channels. It is not on sale yet and nothing on this page
          takes payment.
        </p>
      </header>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {PLANS.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.06}>
            <div
              className={`group relative flex h-full flex-col rounded-xl border bg-surface-1 p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 ${
                p.hot ? "border-accent shadow-glow-accent" : "border-border hover:border-border-strong"
              }`}
            >
              {p.hot && <span className="label absolute -top-2.5 left-6 rounded-full bg-accent px-2 py-0.5 text-bg">Most useful</span>}
              <div className="text-[15px] font-medium text-fg">{p.name}</div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="num text-[44px] leading-none text-fg">{p.price}</span>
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

      <section id="waitlist" className="mx-auto mt-16 max-w-[720px] scroll-mt-24 rounded-xl border border-border bg-surface-1 p-6 text-center">
        <h2 className="text-[20px] font-semibold text-fg">Want Pro?</h2>
        <p className="mt-2 text-[15px] text-fg-2">
          Star the repository or open an issue titled &ldquo;Pro waitlist&rdquo;. We will only build it if people ask for it.
        </p>
        <a
          href="https://github.com/SannyDermawan/Shillboard/issues/new?title=Pro%20waitlist"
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
            { q: "Will grades ever be paid?", a: "No. Grades, caller pages and the API stay free. Pro adds alerts and exports around the same public data." },
            { q: "Can a channel pay for a better grade?", a: "No. Grades come from fixed code and public prices, and every leaderboard is anchored on Solana so changes would show. See the independence policy on the For channels page." },
            { q: "Is this financial advice?", a: "No. Shillboard describes how past calls performed. It does not recommend any token or caller." },
          ]}
        />
      </section>
    </div>
  );
}
