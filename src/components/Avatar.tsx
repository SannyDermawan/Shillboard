import { hueOf } from "@/lib/format";
import type { GradeKey } from "@/lib/grade-style";
import { GradeChip } from "./GradeBadge";

/** Generated avatar: no channel images are fetched or stored. */
export function Avatar({ name, seed, size = 36, grade }: { name: string; seed: string; size?: number; grade?: GradeKey }) {
  const h = hueOf(seed);
  const initials = name.replace(/[^\p{L}\p{N} ]/gu, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <span
        className="inline-flex h-full w-full items-center justify-center rounded-full font-semibold text-fg"
        style={{
          background: `linear-gradient(140deg, hsl(${h} 32% 30%), hsl(${(h + 40) % 360} 28% 18%))`,
          fontSize: Math.round(size * 0.36),
          boxShadow: "inset 0 0 0 1px #ffffff14",
        }}
        aria-hidden
      >
        {initials}
      </span>
      {grade && (
        <span className="absolute -right-1.5 -bottom-1 rounded-[5px] ring-2 ring-bg">
          <GradeChip grade={grade} className="!h-4 !min-w-4 !px-1 !text-[10px]" />
        </span>
      )}
    </span>
  );
}
