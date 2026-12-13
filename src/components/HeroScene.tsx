import { fmtPct } from "@/lib/format";

export interface SceneItem {
  id: string;
  caller: string;
  sym: string;
  mint: string;
  r24h: number | null;
  dead: boolean;
  grade: string | null;
}

const GRADE_BG: Record<string, string> = {
  A: "bg-grade-a",
  B: "bg-grade-b",
  C: "bg-grade-c",
  D: "bg-grade-d",
  F: "bg-grade-f",
};

function initials(s: string) {
  const w = s.replace(/[^\p{L}\p{N} ]/gu, "").trim().split(/\s+/);
  return ((w[0]?.[0] ?? "?") + (w[1]?.[0] ?? "")).toUpperCase();
}

/** One public post, as it would look in a Telegram feed, with the outcome stamped on it. */
function Post({ it, i }: { it: SceneItem; i: number }) {
  const out = it.dead ? "died" : fmtPct(it.r24h);
  const tone = it.dead ? "text-dead" : (it.r24h ?? 0) >= 0 ? "text-pos" : "text-neg";
  return (
    <div className="relative rounded-2xl border border-white/[0.07] bg-[#141414] p-3.5">
      <div className="flex items-center gap-2.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#262626] text-[10px] font-semibold text-fg-2">{initials(it.caller)}</span>
        <span className="min-w-0 truncate text-[12.5px] font-medium text-fg">{it.caller}</span>
      </div>
      <p className="mt-2.5 text-[13px] text-fg-2">
        Called <span className="font-semibold text-fg">${it.sym}</span>
      </p>
      <p className="mt-1 truncate font-mono text-[10.5px] text-fg-3">{it.mint.slice(0, 6)}…{it.mint.slice(-6)}</p>
      <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
        <span className="font-mono text-[10px] tracking-[0.12em] text-fg-3 uppercase">24h</span>
        <span className={`num text-[13px] ${tone}`}>{out}</span>
      </div>
      {it.grade && (
        <span
          className={`scene-stamp absolute -top-2 -right-2 grid h-8 w-8 place-items-center rounded-lg text-[15px] font-bold text-bg ${GRADE_BG[it.grade] ?? "bg-dead"}`}
          style={{ animationDelay: `${(i % 7) * 1.1}s` }}
        >
          {it.grade}
        </span>
      )}
    </div>
  );
}

/**
 * The hero's moving picture: real public calls scrolling past like a wall of Telegram feeds,
 * each one stamped with its caller's grade. Pure CSS motion; stops for reduced motion.
 */
export function HeroScene({ items }: { items: SceneItem[] }) {
  if (!items.length) return null;
  const cols = 9;
  const per = Math.max(7, Math.ceil(items.length / cols));
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div className="scene-tilt absolute top-1/2 left-1/2 flex w-[1960px] gap-4 max-sm:w-[1240px] max-sm:gap-3">
        {Array.from({ length: cols }, (_, c) => {
          const list = Array.from({ length: per }, (_, k) => items[(c + k * cols) % items.length]);
          return (
            <div key={c} className={`flex-1 overflow-hidden ${c % 2 ? "pt-24" : ""}`}>
              <div className="scene-col flex flex-col gap-4 max-sm:gap-3" style={{ animationDuration: `${70 + (c % 3) * 18}s`, animationDirection: c % 2 ? "reverse" : "normal" }}>
                {[...list, ...list].map((it, k) => (
                  <Post key={`${c}-${k}`} it={it} i={k + c} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
