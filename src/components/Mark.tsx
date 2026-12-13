import { useId } from "react";

/**
 * Shillboard mark: an "S" on a split-flap tile, the kind of board that flips to show a result.
 * The hinge line and side notches cut through the tile; on hover the top flap ticks over once.
 */
export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <mask id={`sb-${id}`}>
          <rect width="32" height="32" rx="8" fill="#fff" />
          <rect y="15.45" width="32" height="1.1" fill="#000" />
          <circle cy="16" r="1.9" fill="#000" />
          <circle cx="32" cy="16" r="1.9" fill="#000" />
        </mask>
        <clipPath id={`top-${id}`}><rect width="32" height="16" /></clipPath>
        <clipPath id={`bot-${id}`}><rect y="16" width="32" height="16" /></clipPath>
      </defs>
      <g mask={`url(#sb-${id})`}>
        <g clipPath={`url(#bot-${id})`}>
          <rect width="32" height="32" rx="8" fill="currentColor" />
          <path d={S} fill="none" stroke="var(--color-bg, #0a0a0a)" strokeWidth="3.4" />
        </g>
        <g className="flap" clipPath={`url(#top-${id})`}>
          <rect width="32" height="32" rx="8" fill="currentColor" />
          <path d={S} fill="none" stroke="var(--color-bg, #0a0a0a)" strokeWidth="3.4" />
        </g>
      </g>
    </svg>
  );
}

/** The S, centred on the tile; its middle stroke sits on the hinge. */
export const S = "M21.75 8.75H13.5a3.62 3.62 0 0 0 0 7.25h5a3.62 3.62 0 0 1 0 7.25H10.25";

/** Plain SVG markup of the mark, for the favicon and share images. */
export function markSvg(tile: string, ink: string, px = 64) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 32 32"><defs><mask id="m"><rect width="32" height="32" rx="8" fill="#fff"/><rect y="15.45" width="32" height="1.1" fill="#000"/><circle cy="16" r="1.9" fill="#000"/><circle cx="32" cy="16" r="1.9" fill="#000"/></mask></defs><g mask="url(#m)"><rect width="32" height="32" rx="8" fill="${tile}"/><path d="${S}" fill="none" stroke="${ink}" stroke-width="3.4"/></g></svg>`;
}
