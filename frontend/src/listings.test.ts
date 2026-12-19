import { describe, expect, it } from "vitest";
import { normalizeListing } from "./listings";

describe("normalizeListing", () => {
  it("古い形式のデータに既定値を補う", () => {
    const l = normalizeListing({ id: "1", gradeId: "g1", price: 300, mileage: 1000, year: 2020, url: "" });
    expect(l.repaired).toBe(false);
    expect(l.status).toBe("掲載中");
    expect(l.collectedAt).not.toBe("");
  });

  it("入力済みの値は上書きしない", () => {
    const l = normalizeListing({ id: "1", gradeId: "g1", repaired: true, status: "掲載終了" });
    expect(l.repaired).toBe(true);
    expect(l.status).toBe("掲載終了");
  });
});
