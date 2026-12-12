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
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [items]);

  return (
    <>
      <motion.div aria-hidden className="fixed left-0 right-0 top-[60px] z-40 h-[2px] origin-left bg-accent" style={{ scaleX: progress }} />
      <nav aria-label="On this page" className="sticky top-24 hidden lg:block">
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
