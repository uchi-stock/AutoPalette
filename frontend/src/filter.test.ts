import { describe, expect, it } from "vitest";
import { GRADES } from "./data";
import { EMPTY_CONDITIONS, searchGrades } from "./filter";

describe("searchGrades", () => {
  it("条件なしなら全グレードを新車価格の安い順で返す", () => {
    const r = searchGrades(GRADES, EMPTY_CONDITIONS);
    expect(r).toHaveLength(GRADES.length);
    expect(r[0].newPrice).toBeLessThanOrEqual(r[1].newPrice);
  });

  it("定員・加速・全幅で絞り込める", () => {
    const r = searchGrades(GRADES, { ...EMPTY_CONDITIONS, minSeats: 5, maxAccel: 8, maxWidth: 1800 });
    expect(r.length).toBeGreaterThan(0);
    for (const g of r) {
      expect(g.seats).toBeGreaterThanOrEqual(5);
      expect(g.accel).toBeLessThanOrEqual(8);
      expect(g.width).toBeLessThanOrEqual(1800);
    }
  });

  it("ボディタイプで絞り込める", () => {
    const r = searchGrades(GRADES, { ...EMPTY_CONDITIONS, bodies: ["ワゴン"] });
    expect(r.every((g) => g.body === "ワゴン")).toBe(true);
  });

  it("該当なしなら空配列", () => {
    expect(searchGrades(GRADES, { ...EMPTY_CONDITIONS, maxNewPrice: 10 })).toEqual([]);
  });
});
