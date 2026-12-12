import Link from "next/link";
import { Attribution } from "./Attribution";

const LINKS = [
  ["Leaderboard", "/leaderboard"],
  ["Methodology", "/methodology"],
  ["Audit", "/audit"],
  ["Verify on Solana", "/verify"],
  ["API", "/api-docs"],
  ["Pro", "/pro"],
  ["For channels", "/for-channels"],
  ["GitHub", "https://github.com/SannyDermawan/shillboard"],
] as const;

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {LINKS.map(([l, h]) =>
            h.startsWith("http") ? (
              <a key={h} href={h} target="_blank" rel="noreferrer" className="label text-fg-3 transition-colors hover:text-fg">
                {l}
              </a>
            ) : (
              <Link key={h} href={h} className="label text-fg-3 transition-colors hover:text-fg">
                {l}
              </Link>
            ),
          )}
        </div>
        <Attribution className="mt-6 max-w-[720px]" />
        <p className="mt-2 text-[12px] text-fg-3">
          Shillboard shows measured outcomes of public posts. It does not judge intent. Think a number is wrong?{" "}
          <Link href="/for-channels#corrections" className="text-fg-2 underline decoration-border-strong underline-offset-2 hover:text-fg">
            Request a correction
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
