"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { motion } from "motion/react";
import { Mark } from "./Mark";

/** Landing sections scroll in place; only the leaderboard is its own page.
 *  The rest (compare, verify, methodology, API) lives in the footer. */
type NavItem = { label: string; href: string; section?: string };
const NAV: NavItem[] = [
  { label: "Look up", href: "/#lookup", section: "lookup" },
  { label: "How it works", href: "/#how", section: "how" },
  { label: "FAQ", href: "/#faq", section: "faq" },
  { label: "Leaderboard", href: "/leaderboard" },
];
const MOBILE_NAV: NavItem[] = [...NAV, { label: "Check a channel", href: "/check" }];
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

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
    // Two thresholds, so small scrolls near the top don't flip the bar back and forth.
    const onScroll = () => setScrolled((s) => (s ? window.scrollY > 8 : window.scrollY > 48));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // On the landing page, light up the link of the section in view.
  const [section, setSection] = useState<string | null>(null);
  useEffect(() => {
    if (path !== "/") return;
    const els = NAV.flatMap((n) => (n.section ? [document.getElementById(n.section)] : [])).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setSection(e.target.id);
          else if (e.boundingClientRect.top > 0) setSection((cur) => (cur === e.target.id ? null : cur));
        }
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);
  const isActive = (n: NavItem) => (n.section ? path === "/" && section === n.section : path.startsWith(n.href) || (n.href === "/leaderboard" && path.startsWith("/caller")));
  const onNav = (n: NavItem) => (e: MouseEvent) => {
    if (!n.section || path !== "/") return;
    const el = document.getElementById(n.section);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${n.section}`);
  };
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
      className={`sticky top-0 z-40 border-b pt-3 transition-[background-color,border-color] duration-700 ${EASE} ${clear || float ? "border-transparent bg-transparent" : "border-border bg-bg/80 backdrop-blur-md"}`}
    >
      <div
        className={`mx-auto w-[calc(100%-20px)] border transition-[max-width,transform,background-color,border-color,border-radius,box-shadow] duration-700 ${EASE} md:w-[calc(100%-48px)] ${
          float
            ? "max-w-[1100px] translate-y-1.5 rounded-[20px] border-white/[0.09] bg-[#141414]/75 shadow-[0_16px_48px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            : "max-w-[1152px] translate-y-0 rounded-none border-transparent bg-transparent"
        }`}
      >
      <div className={`flex h-[60px] items-center gap-6 transition-[padding] duration-700 ${EASE} ${float ? "pr-2.5 pl-4" : "px-1.5 md:px-0"}`}>
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => {
            const active = isActive(n);
            return (
              <Link key={n.href} href={n.href} onClick={onNav(n)} className={`relative rounded-sm px-3 py-1.5 text-[14px] transition-colors duration-300 ${active ? "text-fg" : "text-fg-2 hover:text-fg"}`}>
                {n.label}
                {active && (
                  <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-[13px] h-[2px] rounded-full bg-accent" transition={{ type: "spring", stiffness: 260, damping: 32 }} />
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
            aria-label="Search callers (press /)"
            title="Search callers (/)"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-1 text-fg-3 transition-colors duration-300 hover:border-border-strong hover:text-fg md:inline-flex"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
          </button>
          <Link
            href="/check"
            className={`hidden h-9 items-center rounded-full border px-4 text-[13px] transition-colors duration-300 md:inline-flex ${path.startsWith("/check") ? "border-fg-3 text-fg" : "border-border-strong text-fg-2 hover:border-fg-3 hover:text-fg"}`}
          >
            Check a channel
          </Link>
          <Link
            href="/pro"
            className="inline-flex h-9 items-center rounded-full bg-accent px-4 text-[13px] font-semibold text-bg transition-[box-shadow,background-color] duration-300 hover:bg-accent-hover hover:shadow-glow-accent active:scale-[0.97]"
          >
            Get Pro
          </Link>
        </div>
      </div>
      <nav ref={strip} className={`flex gap-1 overflow-x-auto border-t py-1.5 pr-8 [mask-image:linear-gradient(to_right,#000_82%,transparent)] [scrollbar-width:none] transition-colors duration-700 md:hidden ${float ? "border-white/[0.07] px-2" : clear ? "border-transparent" : "border-border"}`}>
        {MOBILE_NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            onClick={onNav(n)}
            data-active={isActive(n) || undefined}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] transition-colors duration-300 ${isActive(n) ? "bg-surface-2 text-fg" : "text-fg-2"}`}
          >
            {n.label}
          </Link>
        ))}
      </nav>
      </div>
    </header>
  );
}
