// メーカー名 → アイコン画像のファイル名（frontend/public/makers/ に置いた画像）。
// 載せていないメーカーは、頭文字のバッジで代用する。権利は frontend/public/makers/README.md を参照
export const MAKER_ICON_FILES: Record<string, string> = {
  トヨタ: "toyota.svg",
  ホンダ: "honda.svg",
  日産: "nissan.svg",
  マツダ: "mazda.svg",
  スズキ: "suzuki.svg",
  スバル: "subaru.png",
  三菱: "mitsubishi.svg",
};

// バッジの色。メーカー名から決まる、ブランドとは無関係の中立色
export function badgeColor(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) % 360;
  return `hsl(${h}, 45%, 42%)`;
}

export function badgeInitial(name: string): string {
  return Array.from(name.trim())[0] ?? "?";
}

// 画像があればそのURL、無ければnull。baseはViteのBASE_URL
export function iconUrl(name: string, base: string): string | null {
  const file = MAKER_ICON_FILES[name];
  return file ? `${base}makers/${file}` : null;
}
