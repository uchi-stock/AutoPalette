import { describe, expect, it } from "vitest";
import { GENERATIONS, GRADES, GRADE_RECORDS, MAKERS, MODELS } from "./data";

describe("車両マスタの階層", () => {
  it("グレード数は結合後の表示用データと一致する", () => {
    expect(GRADES).toHaveLength(GRADE_RECORDS.length);
  });

  it("上位の表は重複なく、下位から必ず参照される", () => {
    expect(new Set(MAKERS.map((m) => m.name)).size).toBe(MAKERS.length);
    expect(MODELS.every((m) => MAKERS.some((k) => k.id === m.makerId))).toBe(true);
    expect(GENERATIONS.every((g) => MODELS.some((m) => m.id === g.modelId))).toBe(true);
    expect(GRADE_RECORDS.every((g) => GENERATIONS.some((n) => n.id === g.generationId))).toBe(true);
  });

  it("同じ車種・世代の複数グレードは世代を共有する", () => {
    expect(GENERATIONS.length).toBeLessThanOrEqual(GRADE_RECORDS.length);
  });

  it("追加の諸元がすべてのグレードに入っている", () => {
    for (const g of GRADES) {
      expect(["ガソリン", "ハイブリッド", "ディーゼル", "EV"]).toContain(g.fuel);
      expect(g.power).toBeGreaterThan(0);
      expect(g.weight).toBeGreaterThan(0);
      expect(g.wheelbase).toBeGreaterThan(0);
      expect(g.clearance).toBeGreaterThan(0);
    }
  });

  it("公式の行は出典つきで、諸元表に無い項目（加速・荷室）はnull、価格は公式の税込価格が入っている", () => {
    const official = GRADES.filter((g) => g.source === "official");
    expect(official.length).toBeGreaterThan(0);
    for (const g of official) {
      expect(g.model).toBe("シエンタ");
      expect(g.accel).toBeNull();
      expect(g.cargo).toBeNull();
      expect(g.newPrice).toBeGreaterThan(200); // 万円（Xガソリン5人乗りが約214.6万円〜）
      expect(g.length).toBe(4260);
    }
  });

  it("出どころはsampleかofficialのどちらかで、全グレードに入っている", () => {
    expect(GRADES.every((g) => g.source === "sample" || g.source === "official")).toBe(true);
  });
});
