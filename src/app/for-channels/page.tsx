import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "For channels",
  description: "How Shillboard treats channel owners: independence, listing, removal and corrections.",
};

const REPO = "https://github.com/SannyDermawan/Shillboard";

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-xl border border-border bg-surface-1 p-6">
      <h2 className="text-[20px] font-semibold text-fg">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-fg-2">{children}</div>
    </section>
  );
}

export default function ForChannels() {
  return (
    <div className="mx-auto max-w-[860px] px-4 pt-12 sm:px-6">
      <header>
        <div className="label text-accent">For channels</div>
        <h1 className="mt-3 text-[40px] font-semibold leading-[1.05] tracking-tight text-fg sm:text-[52px]">Fair to the people we grade.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">
          If you run a channel listed here, this page explains what we measure, what we never do, and how to ask for a fix.
        </p>
      </header>
      <div className="mt-10 space-y-4">
        <Block id="independence" title="Independence">
          <p>No channel can pay for a listing, a grade, a ranking or a removal. We hold no paid relationship with any channel or token we track.</p>
          <p>The rules are code in a public repository, the same for everyone, and every leaderboard is anchored on Solana so it cannot be edited quietly.</p>
        </Block>
        <Block id="what" title="What we show">
          <p>
            Only numbers: how the tokens in your public posts moved after you posted them, including those that died. We never call a person a scammer,
            and grades say nothing about intent. Each page carries the line &ldquo;Past performance, not financial advice.&rdquo;
          </p>
        </Block>
        <Block id="listing" title="Listing and removal">
          <p>We only read channels that anyone can open in a browser at t.me/s. Turning off the public preview stops new reads; your existing calls stay as a record.</p>
          <p>To suggest a channel, open an issue with its public link.</p>
        </Block>
        <Block id="corrections" title="Corrections">
          <p>
            If we read a call wrong (a token you warned against, a wrong time, a reply we counted as a call), tell us. Every correction request is
            public, reviewed, and logged in the methodology changelog when it changes the rules.
          </p>
          <a
            href={`${REPO}/issues/new?template=correction.yml`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-[14px] font-medium text-bg hover:bg-accent-hover"
          >
            Request a correction ↗
          </a>
        </Block>
      </div>
    </div>
  );
}
