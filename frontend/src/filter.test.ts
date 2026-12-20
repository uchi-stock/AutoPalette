import { describe, expect, it } from "vitest";
import { GRADES } from "./data";
import { EMPTY_CONDITIONS, PRESETS, applyPreset, reasons, searchGrades } from "./filter";

describe("searchGrades", () => {
  it("条件なしなら全グレードを新車価格の安い順で返す", () => {
    const r = searchGrades(GRADES, EMPTY_CONDITIONS);
    expect(r).toHaveLength(GRADES.length);
    expect(r[0].newPrice ?? Infinity).toBeLessThanOrEqual(r[1].newPrice ?? Infinity);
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

  it("発売年（以降）で絞り込める", () => {
    const r = searchGrades(GRADES, { ...EMPTY_CONDITIONS, minReleaseYear: 2022 });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((g) => Number(g.release.slice(0, 4)) >= 2022)).toBe(true);
  });

  it("プリセットを適用すると条件が入り、該当の車だけが残る", () => {
    const camp = PRESETS.find((p) => p.label === "家族でキャンプ")!;
    const c = applyPreset(EMPTY_CONDITIONS, camp);
    const r = searchGrades(GRADES, c);
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((g) => g.seats >= 5 && (g.cargo ?? 0) >= 450)).toBe(true);
  });

  it("理由は指定した条件の分だけ返す", () => {
    expect(reasons(GRADES[0], EMPTY_CONDITIONS)).toEqual([]);
    expect(reasons(GRADES[0], { ...EMPTY_CONDITIONS, minSeats: 5, maxAccel: 11 })).toHaveLength(2);
  });
});

describe("値が無い項目の扱い", () => {
  it("荷室・加速・価格の条件を付けると、値が無いグレードは外れる", () => {
    const base = { ...EMPTY_CONDITIONS };
    const hasNull = (g: { cargo: number | null; accel: number | null; newPrice: number | null }) =>
      g.cargo === null || g.accel === null || g.newPrice === null;
    expect(searchGrades(GRADES, { ...base, minCargo: 1 }).some(hasNull)).toBe(false);
    expect(searchGrades(GRADES, { ...base, maxAccel: 99 }).some(hasNull)).toBe(false);
    expect(searchGrades(GRADES, { ...base, maxNewPrice: 9999 }).some(hasNull)).toBe(false);
  });

  it("条件なしなら、値が無いグレードも一覧に出て、価格不明は末尾に並ぶ", () => {
    const all = searchGrades(GRADES, EMPTY_CONDITIONS);
    expect(all).toHaveLength(GRADES.length);
    expect(all[all.length - 1].newPrice).toBeNull();
  });
});
