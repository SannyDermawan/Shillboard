"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Mark } from "./Mark";

const NAV = [
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/methodology", label: "Methodology" },
  { href: "/verify", label: "Verify" },
  { href: "/api-docs", label: "API" },
];

export function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2" aria-label="Shillboard home">
      <Mark size={28} className="text-fg transition-transform duration-300 group-hover:-rotate-3" />
      <span className="text-[16px] font-semibold tracking-[-0.02em] text-fg">Shillboard</span>
    </Link>
  );
}

export function TopBar() {
  const path = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const clear = path === "/" && !scrolled;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return;
      e.preventDefault();
      const el = document.getElementById("caller-search") as HTMLInputElement | null;
      if (el) el.focus();
      else router.push("/leaderboard?focus=1");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);
  return (
    <header className={`sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${clear ? "border-transparent bg-transparent" : "border-border bg-bg/80 backdrop-blur-md"}`}>
      <div className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-6 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => {
            const active = path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={`relative rounded-sm px-3 py-1.5 text-[14px] transition-colors duration-100 ${active ? "text-fg" : "text-fg-2 hover:text-fg"}`}>
                {n.label}
                {active && (
                  <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-[13px] h-[2px] rounded-full bg-accent" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById("caller-search") as HTMLInputElement | null;
              if (el) el.focus();
              else router.push("/leaderboard?focus=1");
            }}
            className="hidden h-9 items-center gap-2 rounded-full border border-border bg-surface-1 pr-1.5 pl-3 text-[13px] text-fg-3 transition-colors duration-100 hover:border-border-strong hover:text-fg-2 sm:inline-flex"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
            Search callers
            <kbd className="ml-3 rounded-[5px] border border-border bg-surface-2 px-1.5 font-mono text-[11px] text-fg-2">/</kbd>
          </button>
          <Link
            href="/pro"
            className="inline-flex h-9 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-bg transition-[box-shadow,background-color] duration-150 hover:bg-accent-hover hover:shadow-glow-accent active:scale-[0.97]"
          >
            Get Pro
          </Link>
        </div>
      </div>
      <nav className={`flex gap-1 overflow-x-auto border-t px-3 py-1.5 transition-colors duration-300 md:hidden ${clear ? "border-transparent" : "border-border"}`}>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] ${path.startsWith(n.href) ? "bg-surface-2 text-fg" : "text-fg-2"}`}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
