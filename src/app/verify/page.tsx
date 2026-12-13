import type { Metadata } from "next";
import { Term } from "@/components/Term";
import { AddressPill } from "@/components/AddressPill";
import { VerifyPanel } from "@/components/VerifyPanel";
import { getSigner, getSnapshot, getSnapshotHistory } from "@/lib/data";
import { utcDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Verify on Solana",
  description: "Every Shillboard leaderboard is hashed into a Merkle root and written to Solana devnet, so nobody can quietly change a grade later.",
};

export default function Verify() {
  const snap = getSnapshot();
  const history = getSnapshotHistory();
  const memo = snap?.memo ?? null;
  const signer = memo?.signer ?? getSigner()?.address ?? null;
  const tx = memo ? `https://explorer.solana.com/tx/${memo.signature}?cluster=devnet` : null;
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6">
      <header className="max-w-[760px]">
        <div className="label text-fg-3">Verify on Solana</div>
        <h1 className="mt-3 text-[40px] font-semibold leading-[1.05] tracking-tight text-fg sm:text-[52px]">Grades you can check.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">
          Each time the leaderboard is rebuilt, every graded caller becomes one line of text. Those lines are hashed into a single{" "}
          <Term k="merkle">Merkle root</Term>, and the root is written to Solana in a <Term k="memo">Memo transaction</Term> on{" "}
          <Term k="devnet">devnet</Term>. If anyone, including us, changed a grade afterwards, the root would no longer match.
        </p>
      </header>

      <ol className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          ["Fingerprint", "All of today's grades are boiled down into one short code. Change a single grade and the code changes completely."],
          ["Public record", "That code is written into a Solana transaction. Nobody can edit or delete it afterwards, including us."],
          ["Your check", "Press Recompute below. Your own browser rebuilds the code from the grades on this page and compares the two."],
        ].map(([t, d], i) => (
          <li key={t} className="flex gap-3 rounded-xl border border-border bg-surface-1 p-5">
            <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-full border border-border-strong text-[12px] text-fg-2">{i + 1}</span>
            <div>
              <div className="text-[15px] font-semibold text-fg">{t}</div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-fg-2">{d}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface-1 p-5">
          <div className="label text-fg-3">Snapshot</div>
          <div className="num mt-2 text-[18px] text-fg">{snap ? utcDate(Date.parse(snap.generatedAt) / 1000) : "none yet"}</div>
          <div className="mt-1 text-[12px] text-fg-3">methodology v{snap?.methodologyVersion ?? "1.0.0"}</div>
        </div>
        <div className="rounded-xl border border-border bg-surface-1 p-5">
          <div className="label text-fg-3">Solana transaction</div>
          {memo && tx ? (
            <>
              <a href={tx} target="_blank" rel="noreferrer" className="mt-2 block truncate font-mono text-[14px] text-accent hover:underline">
                {memo.signature.slice(0, 20)}… ↗
              </a>
              <div className="mt-1 text-[12px] text-fg-3">devnet · slot {memo.slot ?? "pending"}</div>
            </>
          ) : (
            <>
              <div className="mt-2 text-[15px] text-fg-2">Not anchored yet</div>
              <div className="mt-1 text-[12px] text-fg-3">The next data refresh writes it to devnet.</div>
            </>
          )}
        </div>
        <div className="rounded-xl border border-border bg-surface-1 p-5">
          <div className="label text-fg-3">Signer</div>
          {signer ? <div className="mt-2"><AddressPill address={signer} href={`https://explorer.solana.com/address/${signer}?cluster=devnet`} /></div> : <div className="mt-2 text-[15px] text-fg-2">–</div>}
          <div className="mt-1 text-[12px] text-fg-3">Program: Memo v2</div>
        </div>
      </div>

      <section className="mt-8">{snap ? <VerifyPanel snap={snap} /> : <p className="text-fg-3">No snapshot yet.</p>}</section>

      <section className="mt-14 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-[22px] font-semibold text-fg">Check it without us</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-fg-2">
            <li>Open the transaction on Solana Explorer and read the memo. It holds the root and the snapshot time.</li>
            <li>
              Download <a className="text-accent hover:underline" href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/v1/snapshot`}>/api/v1/snapshot</a>. Each leaf is a plain line:
              channel, grade, score, scored calls, median 24h, % up after 7d, % died.
            </li>
            <li>SHA-256 each line, then hash pairs left to right until one hash is left. An odd hash moves up unchanged.</li>
            <li>Compare with the memo. The code is in src/lib/merkle.ts in the public repo.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-[22px] font-semibold text-fg">Earlier snapshots</h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-border">
            {history.length === 0 && <div className="bg-surface-1 px-4 py-6 text-[14px] text-fg-3">The first anchored snapshot will appear here.</div>}
            {history.slice(0, 8).map((h) => (
              <div key={h.memo?.signature ?? h.root} className="flex items-center justify-between gap-4 border-b border-border bg-surface-1 px-4 py-3 last:border-0">
                <span className="num text-[13px] text-fg-2">{utcDate(Date.parse(h.generatedAt) / 1000)}</span>
                <span className="truncate font-mono text-[12px] text-fg-3">{h.root.slice(0, 16)}…</span>
                {h.memo && (
                  <a className="text-[13px] text-accent hover:underline" target="_blank" rel="noreferrer" href={`https://explorer.solana.com/tx/${h.memo.signature}?cluster=devnet`}>
                    tx ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
