import type { Metadata } from "next";
import Link from "next/link";
import { FaqBrowser } from "@/components/FaqBrowser";
import { GlossaryGrid } from "@/components/GlossaryGrid";
import { FAQ } from "@/lib/faq";
import { GLOSSARY, type GlossaryKey } from "@/lib/glossary";

/** Terms the questions above already define; listing them again would say the same thing twice. */
const ANSWERED_ABOVE: GlossaryKey[] = ["call", "caller", "score", "median", "dead"];

export const metadata: Metadata = {
  title: "FAQ",
  description: "Plain answers about Shillboard: what a call is, how the A to F grade is worked out, why dead tokens count, where the data comes from and what the Solana record proves.",
};

export default function FaqPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.flatMap((g) => g.items).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav aria-label="Topics" className="sticky top-24">
            <div className="label mb-3 text-fg-3">Topics</div>
            <ul className="space-y-1 border-l border-border">
              {FAQ.map((g) => (
                <li key={g.title}>
                  <a href={`#${g.title.toLowerCase().replace(/\W+/g, "-")}`} className="block py-1.5 pl-4 text-[13px] text-fg-3 transition-colors hover:text-fg">
                    {g.title}
                  </a>
                </li>
              ))}
              <li>
                <a href="#words" className="block py-1.5 pl-4 text-[13px] text-fg-3 transition-colors hover:text-fg">
                  Words you&apos;ll see
                </a>
              </li>
            </ul>
            <div className="mt-8 rounded-lg border border-border bg-surface-1 p-4">
              <p className="text-[13px] text-fg-2">New here? The leaderboard is the fastest way in.</p>
              <Link href="/leaderboard" className="mt-2 inline-block text-[13px] text-accent hover:text-accent-hover">
                Open the leaderboard →
              </Link>
            </div>
          </nav>
        </aside>

        <div className="min-w-0 max-w-[820px]">
          <header>
            <div className="label text-fg-3">FAQ</div>
            <h1 className="mt-3 text-[40px] leading-[1.05] font-semibold tracking-tight text-fg sm:text-[52px]">Questions, in plain words.</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-fg-2">
              Never traded a memecoin? Start with the first three answers. Each one takes about ten seconds to read.
            </p>
          </header>
          <div className="mt-8">
            <FaqBrowser groups={FAQ} />
          </div>

          <section id="words" className="mt-16 scroll-mt-24">
            <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-fg">Words you&apos;ll see</h2>
            <p className="mt-2 text-[15px] text-fg-2">The rest of the words on the site. Anywhere you see a dotted underline, point at the word or tap it.</p>
            <div className="mt-5">
              <GlossaryGrid keys={(Object.keys(GLOSSARY) as GlossaryKey[]).filter((k) => !ANSWERED_ABOVE.includes(k))} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
