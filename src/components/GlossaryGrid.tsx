import { GLOSSARY, type GlossaryKey } from "@/lib/glossary";

const DEFAULT: GlossaryKey[] = ["call", "caller", "grade", "median24h", "up7d", "dead", "scored", "merkle"];

/** Plain-language word list. Each card is a term and one sentence. */
export function GlossaryGrid({ keys = DEFAULT }: { keys?: GlossaryKey[] }) {
  return (
    <dl className={`grid gap-3 sm:grid-cols-2 ${keys.length > 8 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {keys.map((k) => (
        <div
          key={k}
          id={`term-${k}`}
          className="spot group scroll-mt-24 rounded-lg border border-border bg-surface-1 p-5 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-border-strong"
        >
          <dt className="text-[15px] font-semibold text-fg">{GLOSSARY[k].term}</dt>
          <dd className="mt-2 text-[13.5px] leading-relaxed text-fg-2">{GLOSSARY[k].def}</dd>
        </div>
      ))}
    </dl>
  );
}
