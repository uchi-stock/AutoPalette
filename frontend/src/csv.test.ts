import { describe, expect, it } from "vitest";
import { CSV_SAMPLE, importListings, parseCsv } from "./csv";

describe("parseCsv", () => {
  it("クォート内のカンマ・改行・二重引用符を扱える", () => {
    expect(parseCsv('a,"b,c","d\ne"\n"f""g",h,i')).toEqual([["a", "b,c", "d\ne"], ['f"g', "h", "i"]]);
  });
  it("BOMと空行を無視する", () => {
    expect(parseCsv("\uFEFFa,b\n\n1,2\n")).toEqual([["a", "b"], ["1", "2"]]);
  });
});

describe("importListings", () => {
  it("サンプルを取り込め、グレードに紐付く", () => {
    const r = importListings(CSV_SAMPLE, 1);
    expect(r.errors).toEqual([]);
    expect(r.listings).toHaveLength(1);
    expect(r.listings[0].price).toBe(295);
    expect(r.listings[0].warranty).toBe(true);
    expect(r.listings[0].repaired).toBe(false);
    expect(r.listings[0].priceHistory).toHaveLength(1);
  });

  it("不正な行は行番号つきのエラーにして、他の行は取り込む", () => {
    const csv = "表記,価格,走行距離,年式\nトヨタ ハリアー Z,300,1000,2021\nトヨタ ハリアー Z,abc,1000,2021\n謎の車,300,1000,2021";
    const r = importListings(csv, 1);
    expect(r.listings).toHaveLength(1);
    expect(r.errors).toHaveLength(2);
    expect(r.errors[0]).toContain("3行目");
    expect(r.errors[1]).toContain("4行目");
  });

  it("必須の見出しが無ければ全体を取り込まない", () => {
    const r = importListings("表記,価格\nハリアー,300", 1);
    expect(r.listings).toEqual([]);
    expect(r.errors.length).toBeGreaterThan(0);
  });

  it("掲載日が日付として読めない行は、取り込むが、掲載日を空にして警告する", () => {
    const head = "表記,価格,走行距離,年式,掲載日\n";
    const r = importListings(`${head}トヨタ ハリアー,300,30000,2021,not-a-date\nトヨタ ハリアー,300,30000,2021,2026-13-45\nトヨタ ハリアー,300,30000,2021,2026-12-01`, 1);
    expect(r.listings.map((l) => l.listedAt)).toEqual(["", "", "2026-12-01"]);
    expect(r.errors).toHaveLength(2);
    expect(r.errors[0]).toContain("2行目");
    expect(r.errors[0]).toContain("掲載日");
  });
});
