import type { HeroPath } from "@/lib/data";

const W = 1200;
const H = 360;
const MID = 122; // entry price line
const UP = 90; // px per 10x up
const DOWN = 108; // px per 10x down

const COLOR = { up: "#22C55E", down: "#EF4444", dead: "#737373" } as const;
const OPACITY = { up: 0.75, down: 0.2, dead: 0.13 } as const;

/**
 * Real 7-day price paths of sampled calls, drawn outward from the entry price.
 * Generated from the same data as the leaderboard, so the picture is the finding: most lines end below entry.
 */
export function HeroPaths({ paths }: { paths: HeroPath[] }) {
  if (!paths.length) return null;
  const x = (h: number) => (h / 168) * W;
  const y = (lr: number) => (lr >= 0 ? MID - lr * UP : MID - lr * DOWN);
  const order = [...paths].sort((a, b) => (a.outcome === "up" ? 1 : 0) - (b.outcome === "up" ? 1 : 0));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <line key={i} x1={x((i + 1) * 24)} x2={x((i + 1) * 24)} y1="0" y2={H} stroke="#ffffff" strokeOpacity="0.04" vectorEffect="non-scaling-stroke" />
      ))}
      {order.map((p, i) => {
        const d = p.pts.map(([h, lr], j) => `${j ? "L" : "M"}${x(h).toFixed(1)},${y(lr).toFixed(1)}`).join("");
        return (
          <path
            key={i}
            d={d}
            pathLength={1}
            className="draw"
            style={{ animationDelay: `${0.2 + (i % 24) * 0.05}s`, animationDuration: "2.4s" }}
            fill="none"
            stroke={COLOR[p.outcome]}
            strokeOpacity={OPACITY[p.outcome]}
            strokeWidth={p.outcome === "up" ? 1.5 : 1}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
      <line x1="0" x2={W} y1={MID} y2={MID} stroke="#ffffff" strokeOpacity="0.45" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export const HERO_ENTRY_PCT = (MID / H) * 100;
