import { describe, expect, it } from "vitest";
import { GRADES } from "./data";
import { EMPTY_CONDITIONS, evaluate } from "./filter";
import { diffText, matchSummary, newPriceText, resolveMatch } from "./helpers";
import { matchGrades } from "./matcher";

describe("helpers", () => {
  it("diffTextは、差の符号を付け、比較相手が無ければその旨を返す", () => {
    expect(diffText(null)).toBe("比較相手なし");
    expect(diffText(12)).toBe("+12万円");
    expect(diffText(-5)).toBe("-5万円");
    expect(diffText(0)).toBe("0万円");
  });

  it("newPriceTextは、公式の価格に「約」を付けず、概算には付け、値が無ければ「—」にする", () => {
    const official = GRADES.find((g) => g.priceSource === "official" && g.newPrice !== null)!;
    const sample = GRADES.find((g) => g.priceSource !== "official" && g.newPrice !== null)!;
    expect(newPriceText(official)).toBe(`${official.newPrice}万円`);
    expect(newPriceText(sample)).toBe(`約${sample.newPrice}万円`);
    expect(newPriceText({ ...sample, newPrice: null })).toBe("—");
  });

  it("matchSummaryは、確かめられた項目で数え、不足と不明を分けて示す", () => {
    const g = GRADES.find((x) => x.cargo === null)!;
    const checks = evaluate(g, { ...EMPTY_CONDITIONS, minCargo: 400, minSeats: 99 });
    const text = matchSummary(checks);
    expect(text).toContain("0/1");
    expect(text).toContain("不足: ");
    expect(text).toContain("不明: ");
    expect(matchSummary([])).toBe("0/0");
  });

  it("resolveMatchは、選んだ候補・先頭の候補・候補なしの順で、グレードと確信度を決める", () => {
    const candidates = matchGrades("トヨタ シエンタ");
    expect(candidates.length).toBeGreaterThan(1);
    const top = resolveMatch(candidates, null, "x");
    expect(top).toEqual({ id: candidates[0].grade.id, confidence: candidates[0].confidence });
    const second = resolveMatch(candidates, candidates[1].grade.id, "x");
    expect(second).toEqual({ id: candidates[1].grade.id, confidence: candidates[1].confidence });
    expect(resolveMatch([], null, "fallback")).toEqual({ id: "fallback", confidence: 1 });
    expect(resolveMatch(candidates, "not-in-candidates", "x")).toEqual({ id: "not-in-candidates", confidence: 1 });
  });
});
