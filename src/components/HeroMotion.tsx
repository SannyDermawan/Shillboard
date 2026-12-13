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

/** Monospace line that types its last word, holds it, erases it and moves to the next. */
export function Typewriter({ prefix, words, delay = 0.6, className = "" }: { prefix: string; words: string[]; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [text, setText] = useState("");
  useEffect(() => {
    if (reduce) return;
    let t: ReturnType<typeof setTimeout>;
    let shown = "";
    let w = 0;
    let deleting = false;
    const step = () => {
      const target = prefix + words[w];
      if (!deleting) {
        shown = target.slice(0, shown.length + 1);
        setText(shown);
        if (shown === target) {
          deleting = true;
          t = setTimeout(step, 1700);
          return;
        }
        t = setTimeout(step, 38);
      } else {
        shown = shown.slice(0, -1);
        setText(shown);
        if (shown.length <= prefix.length) {
          deleting = false;
          w = (w + 1) % words.length;
          t = setTimeout(step, 250);
          return;
        }
        t = setTimeout(step, 22);
      }
    };
    t = setTimeout(step, delay * 1000);
    return () => clearTimeout(t);
  }, [prefix, words, delay, reduce]);
  const full = prefix + words.join(", ");
  return (
    <p className={className} aria-label={full}>
      <span aria-hidden>{reduce ? prefix + words[words.length - 1] : text}</span>
      <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-[0.5em] translate-y-[0.15em] animate-[caret_1s_steps(1)_infinite] bg-fg-2" />
    </p>
  );
}
