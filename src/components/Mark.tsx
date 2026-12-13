/**
 * Shillboard mark: a podium of three bars (2nd, 1st, 3rd) cut out of a rounded tile.
 * Pure SVG so it renders anywhere (top bar, favicon, share images). Bars rise on hover of a parent `.group`.
 */
export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  const bar = "origin-bottom [transform-box:fill-box] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <rect width="24" height="24" rx="6.5" fill="currentColor" />
      <g fill="var(--color-bg, #0a0a0a)">
        <rect className={`${bar} group-hover:scale-y-[0.7]`} x="4.5" y="11" width="4.2" height="8" rx="1.1" />
        <rect className={`${bar} delay-75 group-hover:scale-y-[1.12]`} x="9.9" y="6" width="4.2" height="13" rx="1.1" />
        <rect className={`${bar} delay-150 group-hover:scale-y-[1.35]`} x="15.3" y="13.5" width="4.2" height="5.5" rx="1.1" />
      </g>
    </svg>
  );
}
