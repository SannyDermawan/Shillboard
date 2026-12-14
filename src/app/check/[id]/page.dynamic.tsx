import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Attribution } from "@/components/Attribution";
import { ApiTracker } from "@/components/CheckTracker";
import { REQUEST_ID_RE } from "@/lib/check-status";

// Vercel only (the static GitHub Pages build skips *.dynamic.tsx). One request's live status,
// read from the server, so the link works in any browser and survives closing the tab.
export const metadata: Metadata = { title: "Check status", robots: { index: false } };

export default async function CheckStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!REQUEST_ID_RE.test(id)) notFound();
  return (
    <div className="mx-auto max-w-[860px] px-4 pt-12 sm:px-6">
      <header>
        <Link href="/check" className="label text-fg-3 hover:text-fg">
          ← Check a channel
        </Link>
        <h1 className="mt-3 text-[34px] leading-[1.05] font-semibold tracking-tight text-fg sm:text-[44px]">Channel check</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-fg-2">This page updates by itself. Close it whenever you like and open the same link later.</p>
      </header>
      <div className="mt-8">
        <ApiTracker id={id} />
      </div>
      <p className="mt-8 text-[13px] leading-relaxed text-fg-3">
        A grade describes how the tokens in public posts moved after they were posted, dead tokens included. Past performance, not financial advice.
      </p>
      <Attribution className="mt-8" />
    </div>
  );
}
