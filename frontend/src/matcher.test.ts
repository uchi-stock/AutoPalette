import { describe, expect, it } from "vitest";
import { matchGrades } from "./matcher";

describe("matchGrades", () => {
  it("車名・グレードが一致すれば、そのグレードが最上位で確信度が高い", () => {
    const m = matchGrades("トヨタ ハリアー Z（2WD） 80系");
    expect(m[0].grade.model).toBe("ハリアー");
    expect(m[0].confidence).toBeGreaterThanOrEqual(0.9);
  });

  it("全角・半角・大文字小文字の違いを吸収する", () => {
    const m = matchGrades("ｍａｚｄａ　ＣＸ－５");
    expect(m[0].grade.model).toBe("CX-5");
    const m2 = matchGrades("マツダ　ＣＸ－５ 25S");
    expect(m2[0].grade.model).toBe("CX-5");
  });

  it("車種名が無ければ候補を返さない", () => {
    expect(matchGrades("Z 2.0")).toEqual([]);
    expect(matchGrades("")).toEqual([]);
  });

  it("車種名だけなら確信度は低めになる", () => {
    const m = matchGrades("ハリアー");
    expect(m[0].confidence).toBeLessThan(0.7);
  });
});
