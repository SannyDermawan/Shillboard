import { describe, expect, it } from "vitest";
import { FAQ, FAQ_TOP_IDS, faqById } from "../faq";
import { GLOSSARY } from "../glossary";
import { GRADE_CUTOFFS, WEIGHTS } from "../scoring/constants";

const items = FAQ.flatMap((g) => g.items);

describe("FAQ content", () => {
  it("has unique ids", () => {
    const ids = items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("landing questions all exist", () => {
    for (const id of FAQ_TOP_IDS) expect(faqById(id), id).toBeTruthy();
  });
  it("internal links point at real pages", () => {
    const pages = ["/leaderboard", "/check", "/methodology", "/for-channels", "/verify", "/compare", "/faq"];
    for (const i of items) if (i.link && !i.link.href.startsWith("http")) expect(pages).toContain(i.link.href);
  });
  it("states the same grade cut-offs and weights as the scoring code", () => {
    const grade = faqById("grade")!.a;
    for (const c of GRADE_CUTOFFS.filter((c) => c.grade !== "F")) expect(grade).toContain(`${c.min}`);
    expect(grade).toContain(`${WEIGHTS.medianPercentile * 100}%`);
    expect(grade).toContain(`${WEIGHTS.positive7d * 100}%`);
  });
  it("keeps answers short enough to read in seconds", () => {
    for (const i of items) expect(i.a.length, i.q).toBeLessThan(520);
  });
});

describe("glossary", () => {
  it("defines every term in one or two sentences", () => {
    for (const [k, v] of Object.entries(GLOSSARY)) {
      expect(v.def.length, k).toBeLessThan(200);
      expect(v.def.split(". ").length, k).toBeLessThanOrEqual(3);
    }
  });
});
