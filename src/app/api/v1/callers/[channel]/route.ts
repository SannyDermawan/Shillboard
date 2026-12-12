import { ATTRIBUTION, json } from "@/lib/api";
import { getCaller, getLeaderboard } from "@/lib/data";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getLeaderboard().rows.map((r) => ({ channel: r.channel }));
}

export async function GET(_req: Request, ctx: RouteContext<"/api/v1/callers/[channel]">) {
  const { channel } = await ctx.params;
  const c = getCaller(channel);
  return c ? json({ ...ATTRIBUTION, ...c }) : json({ error: "caller not found" }, 404);
}
