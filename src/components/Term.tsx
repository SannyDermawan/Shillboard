import type { ReactNode } from "react";
import { GLOSSARY, type GlossaryKey } from "@/lib/glossary";
import { Tip } from "./Tip";

/** A word with a dotted underline that explains itself on hover, focus or tap. */
export function Term({
  k,
  children,
  width = 260,
  className = "",
  side = "top",
  align = "center",
}: {
  k: GlossaryKey;
  children?: ReactNode;
  width?: number;
  className?: string;
  side?: "top" | "bottom";
  align?: "center" | "start" | "end";
}) {
  const g = GLOSSARY[k];
  return (
    <Tip
      width={width}
      className={className}
      side={side}
      align={align}
      content={
        <>
          <span className="block text-[12px] font-medium text-fg">{g.term}</span>
          <span className="mt-1 block">{g.def}</span>
        </>
      }
    >
      <span tabIndex={0} className="cursor-help rounded-[2px] border-b border-dotted border-fg-3/70 outline-none focus-visible:ring-2 focus-visible:ring-fg/40">
        {children ?? g.term}
      </span>
    </Tip>
  );
}
