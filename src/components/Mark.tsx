import { useId } from "react";

/**
 * Shillboard mark: a bold S on a split-flap tile, the kind of board that flips to show a result.
 * The hinge slit and side notches cut through the tile, the two flaps are shaded apart so the tile
 * reads as a physical object sitting on the page, and on hover the top flap ticks over once.
 */
export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.75))", overflow: "visible" }}
      aria-hidden
    >
      <defs>
        <mask id={`sb${id}`}>
          <rect width="32" height="32" rx="7.5" fill="#fff" />
          <rect y="15.3" width="32" height="1.4" fill="#000" />
          <circle cy="16" r="2.4" fill="#000" />
          <circle cx="32" cy="16" r="2.4" fill="#000" />
        </mask>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f0f0f0" />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e4e4e4" />
          <stop offset="1" stopColor="#d6d6d6" />
        </linearGradient>
        <clipPath id={`ct${id}`}>
          <rect width="32" height="16" />
        </clipPath>
        <clipPath id={`cb${id}`}>
          <rect y="16" width="32" height="16" />
        </clipPath>
      </defs>
      <g mask={`url(#sb${id})`}>
        <g clipPath={`url(#cb${id})`}>
          <rect width="32" height="32" rx="7.5" fill={`url(#b${id})`} />
          <path d={S} fill="none" stroke="#0a0a0a" strokeWidth={4.4} />
        </g>
        <g className="flap" clipPath={`url(#ct${id})`}>
          <rect width="32" height="32" rx="7.5" fill={`url(#t${id})`} />
          <path d={S} fill="none" stroke="#0a0a0a" strokeWidth={4.4} />
        </g>
      </g>
    </svg>
  );
}

/** The S, centred on the tile; its middle bar sits on the hinge. */
export const S = "M22.5 8.5H13.4a3.75 3.75 0 0 0 0 7.5h5.2a3.75 3.75 0 0 1 0 7.5H9.5";

/** Plain SVG markup of the mark, for the favicon and share images. */
export function markSvg(tile: string, ink: string, px = 64) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 32 32"><defs><mask id="m"><rect width="32" height="32" rx="7.5" fill="#fff"/><rect y="15.3" width="32" height="1.4" fill="#000"/><circle cy="16" r="2.4" fill="#000"/><circle cx="32" cy="16" r="2.4" fill="#000"/></mask></defs><g mask="url(#m)"><rect width="32" height="32" rx="7.5" fill="${tile}"/><rect y="16" width="32" height="16" fill="#000" fill-opacity="0.08"/><path d="${S}" fill="none" stroke="${ink}" stroke-width="4.4"/></g></svg>`;
}
