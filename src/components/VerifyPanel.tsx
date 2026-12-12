"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { merkleFromStrings, proofFor, verifyProof } from "@/lib/merkle";
import type { Snapshot } from "@/lib/public-types";
import { GradeChip } from "./GradeBadge";
import type { GradeKey } from "@/lib/grade-style";

type Phase = "idle" | "hashing" | "done";

const short = (h: string, n = 10) => `${h.slice(0, n)}…${h.slice(-6)}`;

/** Recomputes the published Merkle root in the browser and checks one caller's proof. */
export function VerifyPanel({ snap }: { snap: Snapshot }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [shown, setShown] = useState(0);
  const [root, setRoot] = useState<string | null>(null);
  const [levels, setLevels] = useState<string[][] | null>(null);
  const [pick, setPick] = useState<string>(snap.leaves[0]?.channel ?? "");
  const [proofOk, setProofOk] = useState<boolean | null>(null);
  const [proof, setProof] = useState<{ hash: string; side: "L" | "R" }[]>([]);

  async function run() {
    setPhase("hashing");
    setShown(0);
    setProofOk(null);
    const res = await merkleFromStrings(snap.leaves.map((l) => l.leaf));
    // Reveal the leaves one by one so the work is visible; the hashing itself is instant.
    const step = Math.max(25, Math.min(90, 1800 / Math.max(1, snap.leaves.length)));
    for (let i = 1; i <= snap.leaves.length; i++) {
      setShown(i);
      await new Promise((r) => setTimeout(r, step));
    }
    setLevels(res.levels);
    setRoot(res.root);
    setPhase("done");
    await check(pick, res.levels);
  }

  async function check(channel: string, lv = levels) {
    setPick(channel);
    if (!lv) return;
    const i = snap.leaves.findIndex((l) => l.channel === channel);
    if (i < 0) return;
    const p = proofFor(lv, i);
    setProof(p);
    setProofOk(await verifyProof(snap.leaves[i].leaf, p, snap.root));
  }

  const match = root !== null && root === snap.root;
  const gradeOf = (leaf: string) => (leaf.split("|")[2] as GradeKey) ?? "NA";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="rounded-xl border border-border bg-surface-1">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <div className="label text-fg-3">Leaves</div>
            <div className="mt-1 text-[14px] text-fg-2">{snap.leaves.length} callers in this snapshot</div>
          </div>
          <button
            onClick={run}
            disabled={phase === "hashing"}
            className="rounded-full bg-accent px-4 py-2 text-[14px] font-medium text-bg transition-[transform,background] hover:bg-accent-hover active:scale-[0.97] disabled:opacity-60"
          >
            {phase === "hashing" ? "Hashing…" : phase === "done" ? "Run again" : "Recompute in my browser"}
          </button>
        </div>
        <ol className="max-h-[520px] overflow-auto px-2 py-2 font-mono text-[12px]">
          {snap.leaves.map((l, i) => {
            const done = phase !== "idle" && i < shown;
            return (
              <li key={l.channel}>
                <button
                  onClick={() => check(l.channel)}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${pick === l.channel ? "bg-surface-2" : "hover:bg-surface-2/60"}`}
                >
                  <span className="w-5 text-fg-3">{i + 1}</span>
                  <GradeChip grade={gradeOf(l.leaf)} />
                  <span className="min-w-0 flex-1 truncate text-fg-2">{l.leaf.replace("shillboard/v1|", "")}</span>
                  <span className={`w-[112px] shrink-0 whitespace-nowrap text-right transition-colors ${done ? "text-pos" : "text-fg-3"}`}>{done ? `✓ ${l.hash.slice(0, 8)}` : short(l.hash, 6)}</span>
                </button>
              </li>
            );
          })}
          {snap.leaves.length === 0 && <li className="px-3 py-8 text-center font-sans text-[14px] text-fg-3">No graded callers in this snapshot yet.</li>}
        </ol>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-surface-1 p-5">
          <div className="label text-fg-3">Published root</div>
          <div className="mt-2 break-all font-mono text-[12.5px] text-fg">{snap.root}</div>
          <div className="label mt-5 text-fg-3">Root computed here</div>
          <div className="mt-2 min-h-[38px] break-all font-mono text-[12.5px] text-fg-2">{root ?? "Press the button to compute it."}</div>
          <AnimatePresence>
            {phase === "done" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`mt-4 rounded-md px-3 py-2 text-[14px] font-medium ${match ? "bg-pos/15 text-pos" : "bg-neg/15 text-neg"}`}
              >
                {match ? "✓ Match. These grades are the ones that were published." : "✕ No match. The data on this page differs from the published root."}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="rounded-xl border border-border bg-surface-1 p-5">
          <div className="label text-fg-3">Proof for @{pick || "…"}</div>
          {proofOk === null ? (
            <p className="mt-2 text-[13px] text-fg-3">Compute the root, then pick a caller to check that their line is inside it.</p>
          ) : (
            <>
              <ol className="mt-3 space-y-1.5 font-mono text-[11.5px] text-fg-2">
                {proof.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="w-4 text-fg-3">{p.side}</span>
                    <span className="truncate">{p.hash}</span>
                  </li>
                ))}
                {proof.length === 0 && <li className="text-fg-3">Single leaf: the leaf hash is the root.</li>}
              </ol>
              <div className={`mt-3 text-[13px] font-medium ${proofOk ? "text-pos" : "text-neg"}`}>{proofOk ? "✓ Leaf is in the published tree" : "✕ Leaf not in the published tree"}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
