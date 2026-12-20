import { describe, expect, it } from "vitest";
import { GRADES } from "./data";
import { MAKER_ICON_FILES, badgeColor, badgeInitial, iconUrl } from "./makerIcons";

describe("makerIcons", () => {
  it("画像が無いメーカーはnull、あればbase付きのURL", () => {
    expect(iconUrl("存在しないメーカー", "/AutoPalette/")).toBeNull();
    MAKER_ICON_FILES["テスト社"] = "test.svg";
    expect(iconUrl("テスト社", "/AutoPalette/")).toBe("/AutoPalette/makers/test.svg");
    delete MAKER_ICON_FILES["テスト社"];
  });

  it("頭文字と色は、同じ名前なら常に同じ", () => {
    expect(badgeInitial("トヨタ")).toBe("ト");
    expect(badgeInitial("")).toBe("?");
    expect(badgeColor("トヨタ")).toBe(badgeColor("トヨタ"));
    expect(badgeColor("トヨタ")).not.toBe(badgeColor("ホンダ"));
  });

  it("登録した画像のメーカー名は、マスタに存在する", () => {
    const makers = new Set(GRADES.map((g) => g.maker));
    for (const name of Object.keys(MAKER_ICON_FILES)) expect(makers.has(name)).toBe(true);
  });

  it("画像を登録したメーカーはURLを返し、登録していないメーカーはnullを返す", () => {
    expect(iconUrl("トヨタ", "/AutoPalette/")).toBe("/AutoPalette/makers/toyota.svg");
    expect(iconUrl("存在しないメーカー", "/")).toBeNull();
  });
});
