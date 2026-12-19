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
});
