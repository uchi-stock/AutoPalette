import { describe, expect, it } from "vitest";
import { daysListed, normalizeListing, setStatus, updatePrice } from "./listings";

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

  const base = () => normalizeListing({ id: "1", gradeId: "g1", price: 300, collectedAt: "2026-12-01T00:00:00.000Z", listedAt: "" });

  it("最初の価格が履歴に入る", () => {
    expect(base().priceHistory).toEqual([{ price: 300, at: "2026-12-01T00:00:00.000Z" }]);
  });

  it("価格が変わったときだけ履歴が増える", () => {
    const a = updatePrice(base(), 300, "2026-12-05T00:00:00.000Z");
    expect(a.priceHistory).toHaveLength(1);
    const b = updatePrice(a, 280, "2026-12-06T00:00:00.000Z");
    expect(b.priceHistory.map((p) => p.price)).toEqual([300, 280]);
    expect(b.price).toBe(280);
  });

  it("掲載終了後も履歴は残り、掲載日数は終了までで止まる", () => {
    const ended = setStatus(updatePrice(base(), 280, "2026-12-03T00:00:00.000Z"), "掲載終了", "2026-12-11T00:00:00.000Z");
    expect(ended.priceHistory).toHaveLength(2);
    expect(daysListed(ended, "2026-12-31T00:00:00.000Z")).toBe(10);
    const back = setStatus(ended, "掲載中", "2026-12-12T00:00:00.000Z");
    expect(back.endedAt).toBe("");
    expect(daysListed(back, "2026-12-21T00:00:00.000Z")).toBe(20);
  });

  it("日付が読めなくても、掲載日数はNaNにならず、0になる", () => {
    const base = normalizeListing({ id: "1", gradeId: "x" });
    expect(daysListed({ ...base, listedAt: "abc" }, "2026-12-23T00:00:00.000Z")).toBe(0);
    expect(daysListed({ ...base, collectedAt: "x" }, "2026-12-23T00:00:00.000Z")).toBe(0);
  });
});
