import { ATTRIBUTION, json } from "@/lib/api";
import { getLeaderboard, getMeta } from "@/lib/data";

export const dynamic = "force-static";

export function GET() {
  const meta = getMeta();
  return json({ ...ATTRIBUTION, methodologyVersion: meta.methodologyVersion, ...getLeaderboard() });
}
