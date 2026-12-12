"use client";
import { useEffect, useRef, useState } from "react";

/** Token logo from CoinGecko; falls back to the symbol when the image is missing or blocked. */
export function TokenImg({ src, symbol, size = 24, className = "" }: { src: string | null; symbol: string | null; size?: number; className?: string }) {
  const [bad, setBad] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);
  // An image that failed before hydration never fires onError, so check once on mount.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setBad(true);
  }, []);
  if (bad || !src)
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-surface-3 font-mono text-fg-2 ${className}`}
        style={{ width: size, height: size, fontSize: Math.max(9, size * 0.36) }}
      >
        {(symbol ?? "?").slice(0, size > 30 ? 3 : 2).toUpperCase()}
      </span>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={src} alt="" width={size} height={size} loading="lazy" onError={() => setBad(true)} className={`shrink-0 bg-surface-3 object-cover ${className}`} style={{ width: size, height: size }} />
  );
}
