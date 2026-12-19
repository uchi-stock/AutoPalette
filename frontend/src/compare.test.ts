import { describe, expect, it } from "vitest";
import { priceDiffFromPeers, pricePerTenThousandKm } from "./compare";
import { normalizeListing } from "./listings";
import { EMPTY_CONDITIONS, evaluate } from "./filter";
import { GRADES } from "./data";

const mk = (id: string, gradeId: string, price: number) => normalizeListing({ id, gradeId, price, mileage: 20000, year: 2021 });

describe("priceDiffFromPeers", () => {
  it("同じ車種の登録が他にあれば、平均との差を返す", () => {
    const a = mk("1", "g1", 300);
    const b = mk("2", "g1", 280);
    expect(priceDiffFromPeers(a, [a, b])).toBe(20);
    expect(priceDiffFromPeers(b, [a, b])).toBe(-20);
  });
  it("比べる相手がいなければnull", () => {
    const a = mk("1", "g1", 300);
    expect(priceDiffFromPeers(a, [a, mk("2", "g8", 300)])).toBeNull();
  });
});

describe("pricePerTenThousandKm", () => {
  it("走行距離が0ならnull", () => {
    expect(pricePerTenThousandKm({ ...mk("1", "g1", 300), mileage: 0 })).toBeNull();
    expect(pricePerTenThousandKm(mk("1", "g1", 300))).toBe(150);
  });
});

describe("evaluate", () => {
  it("条件ごとに満たす・満たさないを返す", () => {
    const g = GRADES[0];
    const r = evaluate(g, { ...EMPTY_CONDITIONS, minSeats: 7, maxAccel: 11 });
    expect(r.map((c) => c.ok)).toEqual([false, true]);
    expect(evaluate(g, EMPTY_CONDITIONS)).toEqual([]);
  });
});
