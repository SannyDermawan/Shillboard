import { NextResponse, type NextRequest } from "next/server";
import { GhError, clientIp, startCheck } from "@/lib/check-api";

// Vercel only (the GitHub Pages build skips *.dynamic.ts files). Starts a channel check.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "Requests must come from Shillboard itself." }, { status: 403 });
  let channel = "";
  try {
    const body = (await req.json()) as { channel?: unknown };
    channel = typeof body.channel === "string" ? body.channel.slice(0, 200) : "";
  } catch {
    return NextResponse.json({ error: "Send a channel link." }, { status: 400 });
  }
  try {
    const r = await startCheck(fetch, channel, clientIp(req.headers));
    if (!r.ok) return NextResponse.json({ error: r.error, channel: r.channel, already: r.already }, { status: r.status });
    return NextResponse.json(r, { status: r.existing ? 200 : 201 });
  } catch (e) {
    const status = e instanceof GhError ? e.status : 502;
    return NextResponse.json({ error: status === 503 ? "Checking on the site is not switched on yet." : "Could not reach GitHub. Please try again." }, { status });
  }
}
