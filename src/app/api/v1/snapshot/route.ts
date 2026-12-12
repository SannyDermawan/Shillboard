import { ATTRIBUTION, json } from "@/lib/api";
import { getSnapshot } from "@/lib/data";

export const dynamic = "force-static";

export function GET() {
  const s = getSnapshot();
  return s ? json({ ...ATTRIBUTION, ...s }) : json({ error: "no snapshot yet" }, 404);
}
