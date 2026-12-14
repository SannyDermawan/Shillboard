import { NextResponse } from "next/server";
import { GhError, checkStatus } from "@/lib/check-api";

// Vercel only. Where one request stands; cached at the edge for 10 s so many open tabs cost one lookup.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const s = await checkStatus(fetch, id);
    if (!s) return NextResponse.json({ error: "Unknown request." }, { status: 404 });
    const final = s.phase === "done" || s.phase === "failed";
    return NextResponse.json(s, { headers: { "Cache-Control": final ? "public, s-maxage=300" : "public, s-maxage=10, stale-while-revalidate=20" } });
  } catch (e) {
    return NextResponse.json({ error: "Could not reach GitHub." }, { status: e instanceof GhError ? e.status : 502 });
  }
}
