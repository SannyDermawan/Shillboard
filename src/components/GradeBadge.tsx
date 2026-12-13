"use client";
import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { GRADE_STYLE, type GradeKey } from "@/lib/grade-style";

const SIZES = { xs: 22, sm: 30, md: 44, lg: 76, xl: 168 } as const;
const FONT = { xs: 11, sm: 14, md: 19, lg: 32, xl: 70 } as const;
/** Ring stroke in viewBox units (the badge is drawn on a 100 × 100 box). */
const STROKE = { xs: 10, sm: 9, md: 7.5, lg: 6, xl: 4.5 } as const;

/**
 * Grade seal: a dial whose ring fills to the channel's 0–100 score, with the letter in the middle.
 * The ring makes the letter readable as a position on a scale (a C at 64 sits next to a B), and
 * colour is used only on the ring and the letter, not as a filled tile.
 */
export function GradeBadge({
  grade,
  score,
  size = "md",
  stamp = false,
  inView = false,
  delay = 0.15,
  className = "",
}: {
  grade: GradeKey;
  /** 0–100 score; fills the ring. Without it the ring is drawn full. */
  score?: number | null;
  size?: keyof typeof SIZES;
  stamp?: boolean;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const px = SIZES[size];
  const sw = STROKE[size];
  const st = GRADE_STYLE[grade];
  const na = grade === "NA";
  const letter = na ? "–" : grade;
  const r = 50 - sw / 2 - 1;
  const face = r - sw / 2 - (size === "lg" || size === "xl" ? 3 : 1.5);
  const fill = na ? 0 : Math.max(4, Math.min(100, score ?? 100));
  const big = size === "lg" || size === "xl";
  const animated = stamp && !reduce;
  const viewport = { once: true, margin: "-60px" };

  return (
    <span
      className={`relative inline-flex shrink-0 select-none ${className}`}
      style={{ width: px, height: px }}
      role="img"
      aria-label={na ? "No grade yet" : `Grade ${letter}${typeof score === "number" ? `, score ${score.toFixed(0)} of 100` : ""}`}
    >
      <svg width={px} height={px} viewBox="0 0 100 100" aria-hidden className="absolute inset-0 overflow-visible">
        <defs>
          <radialGradient id={`gb${gid}`} cx="50%" cy="30%" r="75%">
            <stop offset="0%" stopColor={na ? "#262626" : st.hex} stopOpacity={na ? 1 : 0.22} />
            <stop offset="100%" stopColor="#101010" stopOpacity={1} />
          </radialGradient>
        </defs>
        <circle cx={50} cy={50} r={face} fill={`url(#gb${gid})`} stroke="#ffffff" strokeOpacity={0.07} strokeWidth={1} />
        <circle cx={50} cy={50} r={r} fill="none" stroke="#ffffff" strokeOpacity={0.09} strokeWidth={sw} strokeDasharray={na ? "3 4" : undefined} />
        {big &&
          Array.from({ length: 20 }, (_, i) => {
            const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
            const r1 = face - 2;
            const r2 = r1 - (i % 2 === 0 ? 4 : 2);
            return (
              <line
                key={i}
                x1={50 + Math.cos(a) * r1}
                y1={50 + Math.sin(a) * r1}
                x2={50 + Math.cos(a) * r2}
                y2={50 + Math.sin(a) * r2}
                stroke="#ffffff"
                strokeOpacity={i % 2 === 0 ? 0.2 : 0.09}
                strokeWidth={size === "xl" ? 0.8 : 1.1}
              />
            );
          })}
        {!na && (
          <motion.circle
            cx={50}
            cy={50}
            r={r}
            fill="none"
            stroke={st.hex}
            strokeWidth={sw}
            strokeLinecap="round"
            pathLength={100}
            transform="rotate(-90 50 50)"
            style={{
              strokeDasharray: animated ? undefined : `${fill} 100`,
              filter: big ? `drop-shadow(0 0 ${size === "xl" ? 10 : 6}px ${st.hex}59)` : undefined,
            }}
            initial={animated ? { strokeDasharray: "0 100" } : false}
            {...(animated
              ? inView
                ? { whileInView: { strokeDasharray: `${fill} 100` }, viewport }
                : { animate: { strokeDasharray: `${fill} 100` } }
              : {})}
            transition={{ duration: big ? 1.1 : 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </svg>
      <motion.span
        className="absolute inset-0 flex items-center justify-center font-extrabold leading-none tracking-[-0.05em]"
        style={{ color: na ? "#8a8a8a" : st.hex, fontSize: FONT[size] }}
        initial={animated ? { opacity: 0, scale: 0.6 } : false}
        {...(animated
          ? inView
            ? { whileInView: { opacity: 1, scale: 1 }, viewport }
            : { animate: { opacity: 1, scale: 1 } }
          : {})}
        transition={{ type: "spring", stiffness: 320, damping: 20, delay: delay + 0.15 }}
      >
        {letter}
      </motion.span>
    </span>
  );
}

/** Inline grade mark for lists: the same ring as the seal, small enough to sit in a line of text. */
export function GradeChip({ grade, className = "" }: { grade: GradeKey; className?: string }) {
  const st = GRADE_STYLE[grade];
  if (grade === "NA") {
    return (
      <span className={`inline-flex h-5 items-center rounded-full border border-dashed border-fg-3/50 px-2 text-[11px] leading-none text-fg-3 ${className}`}>No grade</span>
    );
  }
  return (
    <span
      role="img"
      aria-label={`Grade ${grade}`}
      className={`inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-extrabold leading-none ${st.text} ${className}`}
      style={{ borderColor: st.hex, background: `radial-gradient(circle at 50% 30%, ${st.hex}33, #101010 75%)` }}
    >
      {grade}
    </span>
  );
}
