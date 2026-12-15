"use client";
import { motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";

/** Sticky table of contents with scrollspy and a reading-progress line. */
export function DocToc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    // The active section is the last heading that has reached the top; at the very end of the page, the last one.
    const spy = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = els.filter((e) => e.getBoundingClientRect().top <= 120);
      const now = atEnd ? els.at(-1) : (passed.at(-1) ?? els[0]);
      if (now) setActive(now.id);
    };
    spy();
    window.addEventListener("scroll", spy, { passive: true });
    return () => window.removeEventListener("scroll", spy);
  }, [items]);

  return (
    <>
      <motion.div aria-hidden className="fixed left-0 right-0 top-0 z-50 h-[2px] origin-left bg-accent" style={{ scaleX: progress }} />
      <nav aria-label="On this page" className="sticky top-24 hidden self-start lg:block">
        <div className="label mb-3 text-fg-3">On this page</div>
        <ul className="relative space-y-0.5 border-l border-border">
          {items.map((i) => (
            <li key={i.id} className="relative">
              {active === i.id && (
                <motion.span layoutId="toc-bar" className="absolute -left-px top-0 h-full w-[2px] bg-accent" transition={{ type: "spring", stiffness: 500, damping: 40 }} />
              )}
              <a
                href={`#${i.id}`}
                className={`block py-1.5 pl-4 text-[13px] transition-colors ${active === i.id ? "text-fg" : "text-fg-3 hover:text-fg-2"}`}
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
