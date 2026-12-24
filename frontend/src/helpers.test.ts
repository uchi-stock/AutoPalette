import { describe, expect, it } from "vitest";
import { GRADES, PRICE_FETCHED, SOURCE_NOTE } from "./data";
import { EMPTY_CONDITIONS, evaluate } from "./filter";
import { diffText, fieldSource, matchSummary, newPriceText, resolveMatch, type SourceField } from "./helpers";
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

describe("fieldSource", () => {
  const official = GRADES.find((g) => g.source === "official" && g.torque !== null)!;
  const sample = GRADES.find((g) => g.source === "sample")!;

  it("公式の行は、転記した項目がofficialで、注記は資料の版。新車価格の注記は取得日になる", () => {
    for (const f of ["power", "torque", "weight", "kmpl"] as const) expect(fieldSource(official, f), f).toEqual({ kind: "official", note: official.sourceNote });
    expect(fieldSource(official, "newPrice")).toEqual({ kind: "official", note: `${PRICE_FETCHED}取得` });
    const phv = GRADES.find((g) => g.battery !== null && g.evRange !== null)!;
    for (const f of ["battery", "evRange"] as const) expect(fieldSource(phv, f), f).toEqual({ kind: "official", note: phv.sourceNote });
  });

  it("サンプルの行は、値のある項目がすべてsampleになる", () => {
    for (const f of ["newPrice", "power", "weight", "kmpl", "cargo", "accel"] as const) expect(fieldSource(sample, f), f).toEqual({ kind: "sample", note: SOURCE_NOTE.sample });
  });

  it("値がnullの項目は、公式の行でもサンプルの行でもnoneになる", () => {
    const fields: SourceField[] = ["newPrice", "cargo", "accel", "torque", "battery", "evRange"];
    for (const base of [official, sample]) {
      const g = { ...base, newPrice: null, cargo: null, accel: null, torque: null, battery: null, evRange: null };
      for (const f of fields) expect(fieldSource(g, f), `${base.source} ${f}`).toEqual({ kind: "none", note: "" });
    }
  });

  it("価格だけ公式の行は、新車価格だけがofficialで、ほかの項目はsampleになる", () => {
    const g = { ...sample, priceSource: "official" as const };
    expect(fieldSource(g, "newPrice")).toEqual({ kind: "official", note: `${PRICE_FETCHED}取得` });
    for (const f of ["power", "weight", "kmpl", "cargo", "accel"] as const) expect(fieldSource(g, f).kind, f).toBe("sample");
  });
});
