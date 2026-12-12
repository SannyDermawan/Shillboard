import { ATTRIBUTION, json } from "@/lib/api";
import { getMeta } from "@/lib/data";

export const dynamic = "force-static";

export function GET() {
  return json({ ...ATTRIBUTION, ...getMeta() });
}
