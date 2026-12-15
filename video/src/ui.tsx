import { loadFont } from "@remotion/fonts";
import type { CSSProperties, ReactNode } from "react";
import { Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

void loadFont({ family: "Geist", url: staticFile("fonts/Geist.woff2"), weight: "100 900" });
void loadFont({ family: "Geist Mono", url: staticFile("fonts/GeistMono.woff2"), weight: "100 900" });

// Same values as src/app/globals.css.
export const C = {
  bg: "#0a0a0a", s1: "#111111", s2: "#171717", border: "#242424", strong: "#343434", fg: "#f2f2f2", fg2: "#a3a3a3", fg3: "#737373", pos: "#22c55e", neg: "#ef4444",
  grade: { A: "#22c55e", B: "#a3e635", C: "#facc15", D: "#fb923c", F: "#ef4444" } as Record<string, string>,
};
export const SANS = "Geist, sans-serif";
export const MONO = "'Geist Mono', monospace";
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);

/** Current time in seconds, from the start of the enclosing sequence. */
export const useT = () => useCurrentFrame() / useVideoConfig().fps;
/** 0 to 1 between `from` and `from + dur` seconds, eased out. */
export const prog = (t: number, from: number, dur = 0.6, easing = EASE) => interpolate(t, [from, from + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const Abs = ({ children, style }: { children?: ReactNode; style?: CSSProperties }) => <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>;

const LOGO_S = "M22.5 8.5H13.4a3.75 3.75 0 0 0 0 7.5h5.2a3.75 3.75 0 0 1 0 7.5H9.5";
/** src/app/icon.svg as two flaps that close; `k` 0 is open, 1 is the finished mark. */
export function Logo({ size, k = 1 }: { size: number; k?: number }) {
  const half = (top: boolean) => (
    <svg width={size} height={size} viewBox="0 0 32 32" style={{ position: "absolute", inset: 0, clipPath: top ? "inset(0 0 50% 0)" : "inset(50% 0 0 0)", transform: `translateY(${(top ? -1 : 1) * (1 - k) * size * 0.5}px)`, opacity: Math.min(1, k * 1.6) }}>
      <defs><mask id={top ? "mt" : "mb"}><rect width="32" height="32" rx="7.5" fill="#fff" /><rect y="15.3" width="32" height="1.4" fill="#000" /><circle cy="16" r="2.4" fill="#000" /><circle cx="32" cy="16" r="2.4" fill="#000" /></mask></defs>
      <g mask={`url(#${top ? "mt" : "mb"})`}><rect width="32" height="32" rx="7.5" fill="#f2f2f2" /><rect y="16" width="32" height="16" fill="#000" fillOpacity="0.08" /><path d={LOGO_S} fill="none" stroke="#0a0a0a" strokeWidth="4.4" /></g>
    </svg>
  );
  return <div style={{ position: "relative", width: size, height: size }}>{half(true)}{half(false)}</div>;
}
