"use client";
import { useState } from "react";
import { shortAddr } from "@/lib/format";

export function AddressPill({ address, href, label }: { address: string; href?: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-2 py-0.5 pr-1 pl-2.5 font-mono text-[12px] text-fg-2">
      {label && <span className="text-fg-3">{label}</span>}
      <span title={address}>{shortAddr(address)}</span>
      <button
        type="button"
        onClick={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          try {
            await navigator.clipboard.writeText(address);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          } catch {}
        }}
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-fg-3 transition-colors duration-100 hover:bg-surface-3 hover:text-fg"
        aria-label="Copy address"
      >
        {copied ? (
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#2FD08A" strokeWidth="2"><path d="M3 8.5l3 3 7-7" /></svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="5" width="8" height="8" rx="1.5" /><path d="M3 10V4a1 1 0 011-1h6" /></svg>
        )}
      </button>
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-6 w-6 items-center justify-center rounded-full text-fg-3 transition-colors duration-100 hover:bg-surface-3 hover:text-fg"
          aria-label="Open in explorer"
          onClick={(e) => e.stopPropagation()}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 3h4v4M13 3L7 9M11 9.5V13H3V5h3.5" /></svg>
        </a>
      )}
    </span>
  );
}
