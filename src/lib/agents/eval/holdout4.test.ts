import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { HOLDOUT_OFFERS } from "./holdout";
import { HOLDOUT_2_OFFERS } from "./holdout2";
import { HOLDOUT_3_OFFERS } from "./holdout3";
import { HOLDOUT_4_OFFERS } from "./holdout4";
import { EVAL_OFFERS } from "./offers";
import { HOLDOUT_4_CASES, HOLDOUT_4_PASS_BAR, HOLDOUT_4_RUN } from "./records";

// Holdout 4 is consumed: it ran once, blind, on 2026-12-07, after the rules v3 freeze (rules-9), with
// the rules at ranOnRedFlagSha256, and after the set and its pass bar were committed. Never run it again
// and never relabel it. The advisor had read docs/defects.md and the rules-9 diff before writing it, so
// it is NOT blind to the two new patterns (GAP-9, GAP-10) and is blind to the rest of redFlag.ts.
// Its result is the read-only per-case record in records.ts. A later rule change does not update it.
const HOLDOUT_4_HASHES = {
  // sha256 of holdout4.ts with LF line endings, as committed in "holdout 4 set and pass bar".
  fileSha256: "8a779074fb5d04bf679040ca4a9697a396330417e8be9c10eda081a48357c5d4",
  // redFlag.ts when the set ran: the rules v3 freeze (GAP-9 and GAP-10).
  ranOnRedFlagSha256: "f07120c42ecf93e40a7e138eece86cad70d2b5b04628a989a344910ecd57002f",
  // The current file: sha256 prefix, first 16 hex characters.
  redFlagSha256Prefix: "f07120c42ecf93e4",
};

const SOURCE = "src/lib/agents/eval/holdout4.ts";
const sha256 = (file: string) =>
  createHash("sha256")
    .update(readFileSync(join(process.cwd(), file), "utf8").replaceAll("\r\n", "\n"))
    .digest("hex");

// This test guards the set and its record only. It never runs the rules, so a miss cannot be fixed
// by tuning against it.
describe("blind holdout 4", () => {
  it("is unchanged", () => {
    expect(sha256(SOURCE)).toBe(HOLDOUT_4_HASHES.fileSha256);
  });

  it("records the rules file it ran on, and the current rules file", () => {
    expect(HOLDOUT_4_HASHES.ranOnRedFlagSha256.startsWith(HOLDOUT_4_RUN.ranOnRedFlagPrefix)).toBe(true);
    expect(HOLDOUT_4_HASHES.redFlagSha256Prefix).toMatch(/^[0-9a-f]{16}$/);
    expect(HOLDOUT_4_HASHES.ranOnRedFlagSha256.startsWith(HOLDOUT_4_HASHES.redFlagSha256Prefix)).toBe(true);
    // Rules v3 is the file the set ran on. A later owner-approved rule change updates only the line below.
    expect(sha256("src/lib/agents/redFlag.ts").startsWith(HOLDOUT_4_HASHES.redFlagSha256Prefix)).toBe(true);
  });

  it("has 24 unique cases, H59 to H82, that appear in no other set, in ASCII only", () => {
    const ids = HOLDOUT_4_OFFERS.map((offer) => offer.id);
    expect(ids).toEqual(Array.from({ length: 24 }, (_, i) => `H${59 + i}`));
    expect(HOLDOUT_4_RUN.cases).toBe(HOLDOUT_4_OFFERS.length);
    const otherTexts = new Set(
      [...EVAL_OFFERS, ...HOLDOUT_OFFERS, ...HOLDOUT_2_OFFERS, ...HOLDOUT_3_OFFERS].map((offer) => offer.text),
    );
    expect(HOLDOUT_4_OFFERS.filter((offer) => otherTexts.has(offer.text))).toEqual([]);
    expect(readFileSync(join(process.cwd(), SOURCE), "utf8")).toMatch(/^[ -~\r\n]*$/);
  });

  it("has the texts of docs/holdout4-cases.md, and carries its blindness statement unchanged", () => {
    const doc = readFileSync(join(process.cwd(), "docs/holdout4-cases.md"), "utf8").replaceAll("\r\n", "\n");
    for (const offer of HOLDOUT_4_OFFERS) expect(doc, offer.id).toContain(`${offer.id} | `);
    for (const offer of HOLDOUT_4_OFFERS) expect(doc, offer.id).toContain(`Text: ${offer.text}`);
    expect(doc).toContain(HOLDOUT_4_RUN.blindNote);
  });

  it("has a record for every case, with the labels of the set", () => {
    expect(HOLDOUT_4_RUN.status).toBe("consumed");
    expect(HOLDOUT_4_CASES.map((record) => record.id)).toEqual(HOLDOUT_4_OFFERS.map((offer) => offer.id));
    for (const offer of HOLDOUT_4_OFFERS) {
      const record = HOLDOUT_4_CASES.find((entry) => entry.id === offer.id);
      expect(record?.group, offer.id).toBe(offer.group);
      expect(record?.expectedBand, offer.id).toBe(offer.expectedBand);
      expect(record?.expectedRuleIds, offer.id).toEqual(offer.expectedRuleIds);
      const sameRules = [...(record?.ruleIds ?? [])].sort().join() === [...offer.expectedRuleIds].sort().join();
      expect(record?.match, offer.id).toBe(record?.band === offer.expectedBand && sameRules);
    }
  });

  it("derives the strict result and the bar counts from the record", () => {
    const flagged = (id: string) => {
      const record = HOLDOUT_4_CASES.find((entry) => entry.id === id);
      return record !== undefined && (record.band === "medium" || record.band === "high" || record.score > 0);
    };
    const scams = HOLDOUT_4_CASES.filter((r) => r.group === "scam");
    const legit = HOLDOUT_4_CASES.filter((r) => r.group === "legit");
    expect(scams).toHaveLength(10);
    expect(legit).toHaveLength(10);
    expect(HOLDOUT_4_CASES.filter((r) => r.group === "stress")).toHaveLength(4);
    const count = (n: number, of: number) => `${n} of ${of}`;
    expect(count(HOLDOUT_4_CASES.filter((r) => r.match).length, 24)).toBe(HOLDOUT_4_RUN.strict);
    expect(HOLDOUT_4_PASS_BAR[0].count).toBe(count(scams.filter((r) => r.band === "medium" || r.band === "high").length, 10));
    expect(HOLDOUT_4_PASS_BAR[1].count).toBe(count(legit.filter((r) => flagged(r.id)).length, 10));
    expect(HOLDOUT_4_PASS_BAR[2].count).toBe(String(legit.filter((r) => r.band === "high").length));
  });
});
