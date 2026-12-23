import { describe, expect, it } from "vitest";
import { GRADES } from "./data";
import { EMPTY_CONDITIONS, PRESETS, applyPreset, evaluate, reasons, searchGrades, unknownFields } from "./filter";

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
      if (g.accel !== null) expect(g.accel).toBeLessThanOrEqual(8); // 値が無い行は「不明」として残る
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
    expect(r.every((g) => g.seats >= 5 && (g.cargo === null || g.cargo >= 450))).toBe(true); // 荷室が空欄の行は「不明」として残る
  });

  it("理由は指定した条件の分だけ返す", () => {
    expect(reasons(GRADES[0], EMPTY_CONDITIONS)).toEqual([]);
    expect(reasons(GRADES[0], { ...EMPTY_CONDITIONS, minSeats: 5, maxAccel: 11 })).toHaveLength(2);
  });
});

describe("値が無い項目の扱い", () => {
  it("荷室・加速の条件を付けても、値が無いグレードは外れず「不明」として残る", () => {
    const base = { ...EMPTY_CONDITIONS };
    expect(searchGrades(GRADES, { ...base, minCargo: 1 }).some((g) => g.cargo === null)).toBe(true);
    expect(searchGrades(GRADES, { ...base, maxAccel: 99 }).some((g) => g.accel === null)).toBe(true);
  });

  it("値がある行は、これまでどおり条件で外れる（荷室の条件）", () => {
    const withCargo = GRADES.filter((g) => g.cargo !== null);
    expect(withCargo.length).toBeGreaterThan(0);
    const r = searchGrades(withCargo, { ...EMPTY_CONDITIONS, minCargo: 99999 });
    expect(r).toHaveLength(0);
  });

  it("確かめられない項目は、合致理由に「は不明」と出る。値がある項目は値を出す", () => {
    const g = GRADES.find((x) => x.cargo === null)!;
    const why = reasons(g, { ...EMPTY_CONDITIONS, minCargo: 450, maxAccel: 8 });
    expect(why).toContain("荷室容量は不明");
    expect(why).toContain("0-100km/h加速は不明");
    expect(why.join("")).not.toContain("null");
  });

  it("比較の判定は、確かめられない項目に unknown を付ける", () => {
    const g = GRADES.find((x) => x.cargo === null)!;
    const checks = evaluate(g, { ...EMPTY_CONDITIONS, minCargo: 450 });
    expect(checks).toHaveLength(1);
    expect(checks[0]).toMatchObject({ ok: false, unknown: true });
  });

  it("価格が無いグレードは、価格の条件でも「不明」として残り、条件なしの一覧では末尾に並ぶ", () => {
    const noPrice = { ...GRADES[0], id: "no-price", newPrice: null };
    const list = [noPrice, ...GRADES];
    expect(searchGrades(list, { ...EMPTY_CONDITIONS, maxNewPrice: 9999 }).some((g) => g.id === "no-price")).toBe(true);
    expect(searchGrades(list, { ...EMPTY_CONDITIONS, maxUsedPrice: 9999 }).some((g) => g.id === "no-price")).toBe(true);
    expect(unknownFields(noPrice, { ...EMPTY_CONDITIONS, maxNewPrice: 100 })).toEqual(["新車価格"]);
    const all = searchGrades(list, EMPTY_CONDITIONS);
    expect(all).toHaveLength(list.length);
    expect(all[all.length - 1].id).toBe("no-price");
  });
});

describe("中古相場の目安", () => {
  it("新車価格×残価率で概算し、新車価格が無いグレードは対象外", async () => {
    const { estimateUsedPrice } = await import("./filter");
    expect(estimateUsedPrice(200, 4)).toBe(110);
    expect(estimateUsedPrice(null, 4)).toBeNull();
    const r = searchGrades(GRADES, { ...EMPTY_CONDITIONS, maxUsedPrice: 150, usedAge: 4 });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((g) => g.newPrice !== null && g.newPrice * 0.55 <= 150.5)).toBe(true);
  });

  it("理由に、年落ちと概算の旨が出る", () => {
    const g = GRADES.find((x) => x.newPrice !== null)!;
    const why = reasons(g, { ...EMPTY_CONDITIONS, maxUsedPrice: 999, usedAge: 3 });
    expect(why.join("")).toContain("3年落ち・概算");
  });

  it("並び順: 世代の新しい順・燃費の良い順に並べ替えられる（同じ値は新車価格の安い順）", () => {
    const byRelease = searchGrades(GRADES, { ...EMPTY_CONDITIONS, sort: "release" });
    for (let i = 1; i < byRelease.length; i++) expect(byRelease[i - 1].release >= byRelease[i].release).toBe(true);
    const byKmpl = searchGrades(GRADES, { ...EMPTY_CONDITIONS, sort: "kmpl" });
    for (let i = 1; i < byKmpl.length; i++) expect(byKmpl[i - 1].kmpl >= byKmpl[i].kmpl).toBe(true);
    const byPrice = searchGrades(GRADES, EMPTY_CONDITIONS);
    expect(byPrice).toHaveLength(byKmpl.length);
  });
});
