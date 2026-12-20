import { describe, expect, it } from "vitest";
import { parseQuery } from "./nl";

describe("parseQuery", () => {
  it("初回の例文を条件に変換する", () => {
    const r = parseQuery("家族4人でキャンプ道具が積める。SUVだけでなくワゴンも。3〜5年落ちで予算300万", 2026);
    expect(r.conditions).toMatchObject({ minSeats: 4, minCargo: 450, bodies: ["SUV", "ワゴン"], minReleaseYear: 2021, usedAge: 4, maxUsedPrice: 300 });
    expect(r.notes.length).toBeGreaterThanOrEqual(5);
  });

  it("加速とサイズの条件を読み取る（全角・メートル表記も）", () => {
    const r = parseQuery("0-100km/h加速が６〜７秒、全長４.５ｍ以下、全幅1800mm", 2026);
    expect(r.conditions).toMatchObject({ maxAccel: 7, maxLength: 4500, maxWidth: 1800 });
  });

  it("中古の言及が無い予算は、新車価格の条件になる", () => {
    expect(parseQuery("予算250万円", 2026).conditions).toMatchObject({ maxNewPrice: 250 });
    expect(parseQuery("中古で200万円まで", 2026).conditions).toMatchObject({ maxUsedPrice: 200 });
  });

  it("読み取れない文は、空の結果になる", () => {
    const r = parseQuery("おすすめを教えて", 2026);
    expect(r.notes).toEqual([]);
    expect(r.conditions).toEqual({});
  });
});
