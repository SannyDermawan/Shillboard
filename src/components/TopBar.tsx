"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Mark } from "./Mark";

const NAV = [
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/check", label: "Check a channel" },
  { href: "/compare", label: "Compare" },
  { href: "/methodology", label: "How it works" },
  { href: "/verify", label: "Verify" },
  { href: "/faq", label: "FAQ" },
];

export function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2" aria-label="Shillboard home">
      <Mark size={28} />
      <span className="text-[17px] font-bold tracking-[-0.045em] text-fg">Shillboard</span>
    </Link>
  );
}

export function TopBar() {
  const path = usePathname();
  const strip = useRef<HTMLElement>(null);
  // On phones the section links scroll sideways: bring the current page's link into view.
  useEffect(() => {
    const nav = strip.current;
    const a = nav?.querySelector<HTMLElement>("[data-active]");
    if (nav && a) nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
  }, [path]);
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const clear = path === "/" && !scrolled;
  const float = scrolled;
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
    <header
      data-float={float || undefined}
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color] duration-300 ${clear || float ? "border-transparent bg-transparent" : "border-border bg-bg/80 backdrop-blur-md"}`}
    >
      <div
        className={`mx-auto w-[calc(100%-20px)] border transition-[max-width,transform,background-color,border-color,border-radius,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:w-[calc(100%-48px)] ${
          float
            ? "max-w-[1100px] translate-y-3 rounded-[20px] border-white/[0.09] bg-[#141414]/75 shadow-[0_16px_48px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            : "max-w-[1152px] translate-y-0 rounded-none border-transparent bg-transparent"
        }`}
      >
      <div className={`flex h-[60px] items-center gap-6 transition-[padding] duration-500 ${float ? "pr-2.5 pl-4" : "px-1.5 md:px-0"}`}>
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
      <nav ref={strip} className={`flex gap-1 overflow-x-auto border-t py-1.5 pr-8 [mask-image:linear-gradient(to_right,#000_82%,transparent)] [scrollbar-width:none] transition-colors duration-300 md:hidden ${float ? "border-white/[0.07] px-2" : clear ? "border-transparent" : "border-border"}`}>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} data-active={path.startsWith(n.href) || undefined} className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] ${path.startsWith(n.href) ? "bg-surface-2 text-fg" : "text-fg-2"}`}>
            {n.label}
          </Link>
        ))}
      </nav>
      </div>
    </header>
  );
}
