import type { PublicCall } from "@/lib/public-types";

export type Outcome = "UP" | "FLAT" | "DOWN" | "DIED" | "PENDING" | "NO DATA";

export function outcomeOf(c: Pick<PublicCall, "status" | "dead" | "r7d" | "r24h">): Outcome {
  if (c.status === "no_data" || c.status === "no_pool") return "NO DATA";
  if (c.dead) return "DIED";
  const r = c.r7d ?? c.r24h;
  if (r === null) return "PENDING";
  if (r > 5) return "UP";
  if (r < -5) return "DOWN";
  return "FLAT";
}

const STYLE: Record<Outcome, string> = {
  UP: "bg-pos/10 text-pos",
  FLAT: "bg-surface-3 text-fg-2",
  DOWN: "bg-neg/10 text-neg",
  DIED: "bg-dead/15 text-dead",
  PENDING: "bg-accent/12 text-accent",
  "NO DATA": "bg-surface-3 text-fg-3",
};
const GLYPH: Record<Outcome, string> = { UP: "▲", FLAT: "■", DOWN: "▼", DIED: "✕", PENDING: "◷", "NO DATA": "–" };

export function OutcomeTag({ outcome, large = false }: { outcome: Outcome; large?: boolean }) {
  return (
    <span
      className={`${STYLE[outcome]} inline-flex items-center gap-1 rounded-xs font-mono font-semibold tracking-[0.06em] ${large ? "px-3 py-1.5 text-[13px]" : "px-1.5 py-0.5 text-[10.5px]"}`}
    >
      <span aria-hidden>{GLYPH[outcome]}</span>
      {outcome}
    </span>
  );
}
