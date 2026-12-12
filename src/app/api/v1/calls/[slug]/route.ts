import { ATTRIBUTION, json } from "@/lib/api";
import { getCall, listCallSlugs } from "@/lib/data";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return listCallSlugs().map((slug) => ({ slug }));
}

export async function GET(_req: Request, ctx: RouteContext<"/api/v1/calls/[slug]">) {
  const { slug } = await ctx.params;
  const c = getCall(slug);
  return c ? json({ ...ATTRIBUTION, ...c }) : json({ error: "call not found" }, 404);
}
