import Link from "next/link";
import { GradeBadge } from "@/components/GradeBadge";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[600px] flex-col items-center px-4 pt-28 text-center">
      <GradeBadge grade="NA" size="lg" stamp />
      <h1 className="mt-8 text-[32px] font-semibold text-fg">Nothing graded here.</h1>
      <p className="mt-3 text-[16px] text-fg-2">That page or caller is not on Shillboard. Callers appear once their public channel has posted a Solana token.</p>
      <Link href="/leaderboard" className="mt-8 inline-flex h-10 items-center rounded-full bg-accent px-5 text-[14px] font-medium text-bg hover:bg-accent-hover">
        Open the leaderboard
      </Link>
    </div>
  );
}
