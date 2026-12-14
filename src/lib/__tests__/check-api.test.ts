import { beforeEach, describe, expect, it } from "vitest";
import { checkStatus, parseTitle, resetCaches, startCheck, visitorHash, type Fetcher } from "../check-api";

process.env.SHILLBOARD_GITHUB_TOKEN = "test-token";

type Run = { id: number; display_title: string; status: string; conclusion: string | null; created_at: string; updated_at: string };
const iso = (minAgo: number) => new Date(Date.now() - minAgo * 60_000).toISOString();
const row = (channel: string, grade: string | null = "C") => ({
  channel,
  title: channel,
  totalTracked: 40,
  previewDisabled: false,
  stats30: { grade, score: grade ? 58.4 : null, scoredCalls: 33, medianR24h: -12.6, pctPositive7d: 27.2, pctDead: 44 },
});

/** A fake GitHub: answers the few endpoints the function uses and records what was sent. */
function fakeGitHub(o: { checkRuns?: Run[]; pipelineRuns?: Run[]; rows?: ReturnType<typeof row>[]; steps?: { name: string; status: string }[] }) {
  const sent: { url: string; body?: unknown; auth?: string }[] = [];
  let n = 0;
  const f: Fetcher = async (input, init) => {
    const url = String(input);
    const headers = (init?.headers ?? {}) as Record<string, string>;
    sent.push({ url, body: init?.body ? JSON.parse(String(init.body)) : undefined, auth: headers.Authorization });
    const json = (x: unknown, status = 200) => new Response(status === 204 ? null : JSON.stringify(x), { status });
    if (url.includes("/dispatches")) return json(null, 204);
    if (url.includes("check-request.yml/runs")) return json({ workflow_runs: o.checkRuns ?? [] });
    if (url.includes("pipeline.yml/runs")) return json({ workflow_runs: o.pipelineRuns ?? [] });
    if (url.includes("/jobs")) return json({ jobs: [{ status: "in_progress", steps: o.steps ?? [] }] });
    if (url.includes("leaderboard.json")) return json({ rows: (o.rows ?? []).map((r) => ({ ...r, rank: ++n })) });
    return json({ message: "not found" }, 404);
  };
  return { f, sent };
}

const run = (title: string, over: Partial<Run> = {}): Run => ({ id: 1, display_title: title, status: "completed", conclusion: "success", created_at: iso(10), updated_at: iso(9), ...over });

let ip = 0;
const nextIp = () => `203.0.113.${++ip}`;

describe("on-site channel checks", () => {
  beforeEach(() => resetCaches());

  it("reads the request id and channel back from the run name", () => {
    expect(parseTitle("Check @degenpulse · ab12cd34ef · v:0123456789")).toEqual({ channel: "degenpulse", id: "ab12cd34ef", visitor: "0123456789" });
    expect(parseTitle("Check @x · ab12cd34ef · v:0123456789")).toBeNull();
    expect(parseTitle("Data pipeline")).toBeNull();
  });

  it("validates the link before anything reaches GitHub", async () => {
    const { f, sent } = fakeGitHub({});
    for (const bad of ["", "https://t.me/+AbCdEf", "https://example.com/x", "t.me/abc", "t.me/somethingbot"]) {
      const r = await startCheck(f, bad, nextIp());
      expect(r.ok).toBe(false);
    }
    expect(sent).toHaveLength(0);
  });

  it("starts the workflow with the channel, a fresh id and a hashed visitor, never the IP", async () => {
    const { f, sent } = fakeGitHub({ rows: [row("cryptoizoffice")] });
    const addr = nextIp();
    const r = await startCheck(f, "https://t.me/s/DegenPulse", addr);
    expect(r).toMatchObject({ ok: true, channel: "DegenPulse", existing: false });
    const d = sent.find((s) => s.url.endsWith("/actions/workflows/check-request.yml/dispatches"))!;
    expect(d.auth).toBe("Bearer test-token");
    const inputs = (d.body as { ref: string; inputs: Record<string, string> }).inputs;
    expect(inputs.channel).toBe("DegenPulse");
    expect(inputs.request_id).toMatch(/^[a-z0-9]{10}$/);
    expect(inputs.visitor).toBe(visitorHash(addr));
    expect(JSON.stringify(d.body)).not.toContain(addr);
  });

  it("sends channels already on the board to their page, and reuses a running request for the same channel", async () => {
    const a = fakeGitHub({ rows: [row("cryptoizoffice")] });
    resetCaches();
    expect(await startCheck(a.f, "@CryptoizOffice", nextIp())).toMatchObject({ ok: false, status: 409, already: true });

    resetCaches();
    const b = fakeGitHub({ rows: [], checkRuns: [run("Check @degenpulse · zz12cd34ef · v:0123456789", { status: "in_progress", conclusion: null })] });
    const r = await startCheck(b.f, "degenpulse", nextIp());
    expect(r).toEqual({ ok: true, id: "zz12cd34ef", channel: "degenpulse", existing: true });
    expect(b.sent.some((s) => s.url.includes("/dispatches"))).toBe(false);
  });

  it("limits each visitor to 3 a day and everyone to 20 new channels a day", async () => {
    resetCaches();
    const addr = nextIp();
    const v = visitorHash(addr);
    const mine = ["aaaaa1", "aaaaa2", "aaaaa3"].map((c, i) => run(`Check @${c} · ${"abcdefghi" + i} · v:${v}`));
    const a = fakeGitHub({ rows: [], checkRuns: mine });
    expect(await startCheck(a.f, "newchannel", addr)).toMatchObject({ ok: false, status: 429 });

    const many = Array.from({ length: 20 }, (_, i) => run(`Check @chan${String(i).padStart(3, "0")} · ${"bcdefghi" + String(i).padStart(2, "0")} · v:0123456789`));
    const b = fakeGitHub({ rows: [], checkRuns: many });
    expect(await startCheck(b.f, "newchannel", nextIp())).toMatchObject({ ok: false, status: 429 });

    // Same visitor twice within 15 s is refused before GitHub is asked.
    const c = fakeGitHub({ rows: [] });
    const again = nextIp();
    await startCheck(c.f, "firstone", again);
    expect(await startCheck(c.f, "secondone", again)).toMatchObject({ ok: false, status: 429 });
  });

  it("reports each stage from the workflow runs and the published data", async () => {
    const title = "Check @degenpulse · ab12cd34ef · v:0123456789";
    expect((await checkStatus(fakeGitHub({}).f, "not-an-id"))).toBeNull();
    expect((await checkStatus(fakeGitHub({}).f, "ab12cd34ef"))?.phase).toBe("unknown");
    expect((await checkStatus(fakeGitHub({ checkRuns: [run(title, { status: "in_progress", conclusion: null })] }).f, "ab12cd34ef"))?.phase).toBe("received");
    expect((await checkStatus(fakeGitHub({ checkRuns: [run(title, { conclusion: "failure" })] }).f, "ab12cd34ef"))?.phase).toBe("failed");

    resetCaches();
    const queued = await checkStatus(
      fakeGitHub({
        checkRuns: [run(title)],
        rows: [],
        pipelineRuns: [run("Data pipeline", { id: 7, status: "queued", conclusion: null, created_at: iso(8) }), run("Data pipeline", { id: 6, status: "in_progress", conclusion: null, created_at: iso(30) })],
      }).f,
      "ab12cd34ef",
    );
    expect(queued).toMatchObject({ phase: "queued", busy: true, channel: "degenpulse" });

    resetCaches();
    const running = await checkStatus(
      fakeGitHub({
        checkRuns: [run(title)],
        rows: [],
        pipelineRuns: [run("Data pipeline", { id: 7, status: "in_progress", conclusion: null, created_at: iso(8) })],
        steps: [{ name: "Run pipeline", status: "in_progress" }],
      }).f,
      "ab12cd34ef",
    );
    expect(running?.phase).toBe("running");

    resetCaches();
    const done = await checkStatus(fakeGitHub({ checkRuns: [run(title)], rows: [row("degenpulse")], pipelineRuns: [run("Data pipeline", { id: 7, created_at: iso(8), updated_at: iso(1) })] }).f, "ab12cd34ef");
    expect(done).toMatchObject({ phase: "done", channel: "degenpulse", row: { grade: "C", score: 58.4, scoredCalls: 33 } });
  });
});
