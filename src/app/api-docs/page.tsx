import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { getLeaderboard, getMeta } from "@/lib/data";

export const metadata: Metadata = {
  title: "API",
  description: "Free read-only JSON for every Shillboard grade, caller and call.",
};

const ENDPOINTS = [
  ["GET", "/api/v1/leaderboard", "Every tracked caller, ranked, with 30-day and 7-day stats."],
  ["GET", "/api/v1/callers/{channel}", "One caller: stats, grade inputs and every call."],
  ["GET", "/api/v1/calls/{slug}", "One call: entry, checkpoints, outcome, price series and the CoinGecko endpoints used."],
  ["GET", "/api/v1/snapshot", "The Merkle leaves and root published to Solana devnet."],
  ["GET", "/api/v1/meta", "Dataset totals and when it was last refreshed."],
] as const;

export default function ApiDocs() {
  const meta = getMeta();
  const row = getLeaderboard().rows.find((r) => r.stats30.grade) ?? getLeaderboard().rows[0];
  const ch = row?.channel ?? "example_channel";
  const sample = row
    ? JSON.stringify(
        {
          rank: row.rank,
          channel: row.channel,
          title: row.title,
          stats30: {
            grade: row.stats30.grade,
            score: row.stats30.score,
            scoredCalls: row.stats30.scoredCalls,
            medianR24h: row.stats30.medianR24h,
            pctPositive7d: row.stats30.pctPositive7d,
            pctDead: row.stats30.pctDead,
          },
        },
        null,
        2,
      )
    : "{}";
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://shillboard.vercel.app").replace(/\/$/, "");
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-12 sm:px-6">
      <header className="max-w-[760px]">
        <div className="label text-accent">API</div>
        <h1 className="mt-3 text-[40px] font-semibold leading-[1.05] tracking-tight text-fg sm:text-[52px]">Grades as JSON.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">
          Everything on the site is available as static, read-only JSON. No key, open CORS, refreshed twice a day. Last refresh:{" "}
          <span className="num text-fg">{meta.generatedAt.slice(0, 16).replace("T", " ")} UTC</span>.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-border">
          {ENDPOINTS.map(([m, p, d]) => (
            <div key={p} className="border-b border-border bg-surface-1 px-5 py-4 last:border-0">
              <div className="flex items-center gap-3">
                <span className="rounded-sm bg-pos/15 px-1.5 py-0.5 font-mono text-[11px] text-pos">{m}</span>
                <code className="font-mono text-[13.5px] text-fg">{p}</code>
              </div>
              <p className="mt-1.5 text-[14px] text-fg-3">{d}</p>
            </div>
          ))}
          <div className="bg-surface-1 px-5 py-4 text-[13px] leading-relaxed text-fg-3">
            Every response carries the CoinGecko attribution and the line &ldquo;Past performance, not financial advice.&rdquo; Please keep both when you show the data.
          </div>
        </div>
        <CodeBlock
          tabs={[
            { label: "curl", lang: "json", code: `$ curl ${base}/api/v1/leaderboard\n\n# rows[0]\n${sample}` },
            {
              label: "TypeScript",
              lang: "ts",
              code: `const res = await fetch("${base}/api/v1/leaderboard");\nconst { rows } = await res.json();\nconst graded = rows.filter((r) => r.stats30.grade);\nconsole.log(graded.map((r) => \`\${r.title}: \${r.stats30.grade}\`));`,
            },
            {
              label: "Python",
              lang: "py",
              code: `import requests\n\nrows = requests.get("${base}/api/v1/leaderboard").json()["rows"]\nfor r in rows:\n    print(r["title"], r["stats30"]["grade"])`,
            },
          ]}
        />
      </div>
    </div>
  );
}
