"use client";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

/** Children arrive out of a soft blur, one after another. */
export function BlurIn({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(14px)", y: 14 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{ duration: reduce ? 0.2 : 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Monospace line that types itself out, with a blinking caret. */
export function Typewriter({ text, delay = 0.6, speed = 34, className = "" }: { text: string; delay?: number; speed?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      i += 1;
      setN(i);
      if (i < text.length) t = setTimeout(tick, speed);
    };
    t = setTimeout(tick, delay * 1000);
    return () => clearTimeout(t);
  }, [text, delay, speed, reduce]);
  const shown = reduce ? text : text.slice(0, n);
  return (
    <p className={className} aria-label={text}>
      <span aria-hidden>{shown}</span>
      <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] animate-[caret_1s_steps(1)_infinite] bg-fg-2" />
    </p>
  );
}
