/**
 * Shillboard mark: a heavy geometric S drawn as one flat shape, no tile, so it sits in the page
 * like a printed mark. The same S on a rounded tile is used where a tile is needed (favicon, share images).
 */
export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <path d={S} fill="none" stroke="currentColor" strokeWidth={5.2} />
    </svg>
  );
}

/** The S: three bars of equal weight with round turns, square ends. */
export const S = "M25 6.5H12.5a4.75 4.75 0 0 0 0 9.5h7a4.75 4.75 0 0 1 0 9.5H7";
/** Tighter S for inside a tile. */
const S_TILE = "M22.5 9.25H13.6a3.38 3.38 0 0 0 0 6.75h4.8a3.38 3.38 0 0 1 0 6.75H9.5";

/** Plain SVG markup of the mark on a tile, for the favicon and share images. */
export function markSvg(tile: string, ink: string, px = 64) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 32 32"><rect width="32" height="32" rx="7.5" fill="${tile}"/><path d="${S_TILE}" fill="none" stroke="${ink}" stroke-width="4.5"/></svg>`;
}
