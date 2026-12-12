"use client";
import { motion, useReducedMotion } from "motion/react";
import { GRADE_STYLE, type GradeKey } from "@/lib/grade-style";

const SIZES = { xs: 22, sm: 28, md: 44, lg: 72, xl: 168 } as const;
const FONT = { xs: 12, sm: 14, md: 22, lg: 40, xl: 104 } as const;

export function GradeBadge({
  grade,
  size = "md",
  stamp = false,
  inView = false,
  delay = 0.15,
  className = "",
}: {
  grade: GradeKey;
  size?: keyof typeof SIZES;
  stamp?: boolean;
  /** Stamp when scrolled into view instead of on mount. */
  inView?: boolean;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const px = SIZES[size];
  const st = GRADE_STYLE[grade];
  const glow = size === "lg" || size === "xl" ? st.glow : "none";
  const letter = grade === "NA" ? "–" : grade;
  const animate = { scale: 1, rotate: 0, opacity: 1, x: grade === "F" && !reduce ? [0, -4, 4, -2, 0] : 0 };
  const initial = reduce ? { opacity: 0 } : { scale: 1.4, rotate: -8, opacity: 0 };
  const transition = reduce
    ? { duration: 0.15 }
    : {
        type: "spring" as const,
        stiffness: 260,
        damping: 18,
        mass: 0.9,
        delay,
        x: { duration: 0.3, delay: delay + 0.35 },
      };
  const style = {
    width: px,
    height: px,
    borderRadius: px * 0.28,
    fontSize: FONT[size],
    boxShadow: `${glow !== "none" ? glow + ", " : ""}inset 0 1px 0 #ffffff33`,
  };
  const cls = `${st.bg} inline-flex shrink-0 select-none items-center justify-center font-extrabold leading-none tracking-[-0.04em] text-bg ${className}`;
  if (!stamp) {
    return (
      <span className={cls} style={style} aria-label={`Grade ${letter}`} role="img">
        {letter}
      </span>
    );
  }
  return (
    <motion.span
      className={cls}
      style={style}
      aria-label={`Grade ${letter}`}
      role="img"
      initial={initial}
      {...(inView ? { whileInView: animate, viewport: { once: true, margin: "-60px" } } : { animate })}
      transition={transition}
      whileHover={reduce ? undefined : { scale: 1.04 }}
    >
      {letter}
    </motion.span>
  );
}

export function GradeChip({ grade, className = "" }: { grade: GradeKey; className?: string }) {
  const st = GRADE_STYLE[grade];
  return (
    <span
      className={`${st.soft} ${st.text} inline-flex h-5 min-w-5 items-center justify-center rounded-xs px-1.5 font-mono text-[12px] font-bold leading-none ${className}`}
    >
      {grade === "NA" ? "N/A" : grade}
    </span>
  );
}
