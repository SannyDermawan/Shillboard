"use client";
import { motion } from "motion/react";
import { useState } from "react";

/** Tabbed code card with a copy button. JSON grade letters are tinted with grade colors. */
export function CodeBlock({ tabs }: { tabs: { label: string; code: string; lang?: "json" | "sh" | "ts" | "py" }[] }) {
  const [i, setI] = useState(0);
  const [copied, setCopied] = useState(false);
  const t = tabs[i];
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-1">
      <div className="flex items-center justify-between border-b border-border px-2">
        <div className="flex">
          {tabs.map((x, k) => (
            <button key={x.label} onClick={() => setI(k)} className={`relative px-3 py-2.5 font-mono text-[12px] ${k === i ? "text-fg" : "text-fg-3 hover:text-fg-2"}`}>
              {x.label}
              {k === i && tabs.length > 1 && <motion.span layoutId={`cb-${tabs.map((x) => x.label).join()}`} className="absolute inset-x-2 -bottom-px h-[2px] bg-accent" />}
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(t.code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
          className="label rounded-md px-2 py-1 text-fg-3 transition-colors hover:bg-surface-2 hover:text-fg"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="max-h-[460px] overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-fg-2">
        <code>{t.lang === "json" ? tint(t.code) : t.code}</code>
      </pre>
    </div>
  );
}

const GRADE_HEX: Record<string, string> = { A: "#5BE3A6", B: "#B8E05C", C: "#F2CF4A", D: "#F59A4C", F: "#F0506E" };
function tint(code: string) {
  const parts = code.split(/("grade": "[A-F]")/g);
  return parts.map((p, k) => {
    const m = p.match(/^"grade": "([A-F])"$/);
    if (!m) return <span key={k}>{p}</span>;
    return (
      <span key={k}>
        {'"grade": '}
        <span style={{ color: GRADE_HEX[m[1]] }}>{`"${m[1]}"`}</span>
      </span>
    );
  });
}
