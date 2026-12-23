import { describe, expect, it } from "vitest";
import { GENERATIONS, GRADES, GRADE_RECORDS, MAKERS, MODELS, PRICE_FETCHED } from "./data";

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
      expect(["シエンタ", "アクア", "ヴォクシー", "GR86", "ハリアー", "カローラツーリング", "RAV4", "ヤリスクロス", "プリウス", "カローラクロス", "ノア", "ルーミー", "ライズ", "アルファード"]).toContain(g.model);
      expect(g.accel).toBeNull();
      expect(g.cargo).toBeNull();
      expect(g.newPrice).toBeGreaterThan(100); // 万円（ルーミーGが約199.0万円〜。円のまま入れた誤りを検知する下限）
      expect(g.priceSource).toBe("official");
    }
  });

  it("出どころはsampleかofficialのどちらかで、全グレードに入っている", () => {
    expect(GRADES.every((g) => g.source === "sample" || g.source === "official")).toBe(true);
  });

  it("プリウスのU・Xは全高1420・最低地上高145、Z・Gは1430・150（諸元表の注記どおり）", () => {
    const p = GRADES.filter((g) => g.model === "プリウス");
    const hc = (n: string) => { const g = p.find((x) => x.grade.startsWith(n))!; return [g.height, g.clearance]; };
    expect([hc("U"), hc("X"), hc("Z（ハイブ"), hc("G（ハイブ")]).toEqual([[1420, 145], [1420, 145], [1430, 150], [1430, 150]]);
  });

  it("4WD・E-Fourの行は、駆動が4WDで、2WDより重い。ボクシー系・アクアは全高・最低地上高も諸元表の［ ］の値になる", () => {
    const g = (m: string, n: string) => GRADES.find((x) => x.model === m && x.grade === n)!;
    expect(g("アクア", "Z（E-Four）")).toMatchObject({ drive: "4WD", weight: 1240, height: 1505, clearance: 155 });
    expect(g("アクア", "Z（2WD）")).toMatchObject({ drive: "FF", weight: 1150, height: 1485, clearance: 140 });
    expect(g("ノア", "S-Z E-Four（7人乗り）")).toMatchObject({ drive: "4WD", weight: 1720, height: 1925, clearance: 125 });
    expect(g("シエンタ", "ハイブリッド Z 7人乗り E-Four")).toMatchObject({ drive: "4WD", weight: 1430, height: 1715 });
    const four = GRADES.filter((x) => x.source === "official" && x.drive === "4WD");
    expect(four.length).toBeGreaterThanOrEqual(34);
    for (const x of four) {
      const twin = GRADES.find((y) => y.model === x.model && y.drive === "FF" && y.seats === x.seats && y.fuel === x.fuel && y.power === x.power);
      if (twin) expect(x.weight).toBeGreaterThan(twin.weight - 200);
    }
  });

  it("ライズの重量は、グレードの列の位置どおり（ガソリンG・Xは同じ欄）。アルファードのPHEVは全高1945・最低地上高155", () => {
    const g = (m: string, n: string) => GRADES.find((x) => x.model === m && x.grade === n)!;
    expect([g("ライズ", "G（ガソリン車・2WD）").weight, g("ライズ", "X（ガソリン車・2WD）").weight]).toEqual([970, 970]);
    expect(g("ライズ", "Z（ガソリン車・4WD）")).toMatchObject({ drive: "4WD", weight: 1050 });
    expect(g("アルファード", "Z（プラグインハイブリッド車・E-Four・6人乗り）")).toMatchObject({ drive: "4WD", weight: 2440, height: 1945, clearance: 155, seats: 6 });
    expect(g("アルファード", "G（ハイブリッド車・2WD・8人乗り）").seats).toBe(8);
  });

  it("公式の行は、2WD・E-Four・4WDを合わせて113行（シエンタ18・アクア9・ヴォクシー5・GR86 5・ハリアー6・カローラツーリング6・RAV4 4・ヤリスクロス11・プリウス10・カローラクロス4・ノア8・ルーミー7・ライズ8・アルファード12）で、サンプルの行とは重ならない", () => {
    const models = ["シエンタ", "アクア", "ヴォクシー", "GR86", "ハリアー", "カローラツーリング", "RAV4", "ヤリスクロス", "プリウス", "カローラクロス", "ノア", "ルーミー", "ライズ", "アルファード"];
    const count = (m: string, src: string) => GRADES.filter((g) => g.model === m && g.source === src).length;
    expect(models.map((m) => count(m, "official"))).toEqual([18, 9, 5, 5, 6, 6, 4, 11, 10, 4, 8, 7, 8, 12]);
    expect(models.slice(1).map((m) => count(m, "sample"))).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it("RAV4の公式の行は、E-Four（4WD）で、PHVは車両重量・全高・最低地上高がハイブリッド車と違う", () => {
    const rav4 = GRADES.filter((g) => g.model === "RAV4");
    expect(rav4.every((g) => g.drive === "4WD")).toBe(true);
    const phv = rav4.find((g) => g.grade.startsWith("Z（プラグイン"))!;
    const hv = rav4.find((g) => g.grade.startsWith("Z（ハイブリッド"))!;
    expect([phv.weight, phv.height, phv.clearance]).toEqual([1980, 1685, 195]);
    expect([hv.weight, hv.height, hv.clearance]).toEqual([1720, 1680, 190]);
  });

  it("GR86の公式の行は、後輪駆動・定員4・出力235psで、MTとATの燃費の差が出ている", () => {
    const rz = GRADES.filter((g) => g.model === "GR86" && g.grade.startsWith("RZ"));
    expect(rz.map((g) => [g.drive, g.seats, g.power])).toEqual([["FR", 4, 235], ["FR", 4, 235]]);
    expect(rz.map((g) => g.kmpl).sort()).toEqual([11.7, 11.9]);
  });

  it("公式の行は、資料の版と価格の取得日を含む出典を持ち、サンプルの行は持たない", () => {
    for (const g of GRADES) {
      if (g.source === "official") {
        expect(g.sourceNote).toMatch(/主要諸元表（.+ 20\d\d年\d+月版）/);
        expect(g.sourceNote).toContain(`${PRICE_FETCHED}取得`);
      } else {
        expect(g.sourceNote).toBeUndefined();
      }
    }
  });

  it("エンジンの最大トルクは、公式の行だけに入り、サンプルの行とRAV4はnullである", () => {
    for (const g of GRADES.filter((x) => x.source === "sample")) expect(g.torque).toBeNull();
    const official = GRADES.filter((x) => x.source === "official");
    for (const g of official.filter((x) => x.model !== "RAV4")) expect(g.torque, `${g.model} ${g.grade}`).not.toBeNull();
    for (const g of official.filter((x) => x.model === "RAV4")) expect(g.torque).toBeNull();
  });

  it("同じ車種・同じ出力のエンジンは、同じトルクになる。アクアは120N・m、ルーミーの98psは140N・m", () => {
    const byEngine = new Map<string, Set<number | null>>();
    for (const g of GRADES.filter((x) => x.source === "official")) {
      const k = `${g.model}|${g.power}`;
      byEngine.set(k, (byEngine.get(k) ?? new Set()).add(g.torque));
    }
    for (const [k, v] of byEngine) expect(v.size, k).toBe(1);
    expect(GRADES.find((g) => g.model === "アクア" && g.source === "official")?.torque).toBe(120);
    expect(GRADES.find((g) => g.model === "ルーミー" && g.power === 98)?.torque).toBe(140);
  });

  it("電池容量とEV航続距離は、諸元表から特定できたプラグインハイブリッド車の行だけに入る", () => {
    const withEv = GRADES.filter((g) => g.battery !== null || g.evRange !== null);
    expect(withEv).toHaveLength(4);
    for (const g of withEv) expect(g.grade, g.model).toContain("プラグインハイブリッド車");
    const rav4 = withEv.filter((g) => g.model === "RAV4");
    expect(rav4.map((g) => [g.evRange, g.battery])).toEqual([[151, 22.68], [145, 22.68]]);
    for (const g of withEv.filter((x) => x.model === "プリウス")) expect([g.evRange, g.battery]).toEqual([null, 13.59]);
  });
});
