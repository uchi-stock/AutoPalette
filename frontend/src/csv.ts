import { matchGrades } from "./matcher";
import { normalizeListing, type Listing } from "./listings";

// 取り込むCSVの列（1行目は見出し）。表記・価格・走行距離・年式は必須
export const CSV_HEADERS = ["表記", "価格", "走行距離", "年式", "URL", "修復歴", "車検", "保証", "所在地", "掲載日"];
export const CSV_SAMPLE = `${CSV_HEADERS.join(",")}\nトヨタ ハリアー Z 2.0,295,30000,2021,https://example.com/1,なし,2027-03,あり,東京都,2026-12-01`;

// ダブルクォートと、クォート内の改行・カンマに対応した最小のCSV解析
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

const yes = (v: string) => ["あり", "有", "1", "true", "○", "yes"].includes(v.trim().toLowerCase());

export interface ImportResult {
  listings: Listing[];
  errors: string[]; // 「2行目: ...」の形
}

export function importListings(text: string, idBase = Date.now()): ImportResult {
  const rows = parseCsv(text);
  const errors: string[] = [];
  const listings: Listing[] = [];
  if (rows.length === 0) return { listings, errors: ["CSVが空です"] };
  const head = rows[0].map((h) => h.trim());
  const idx = (name: string) => head.indexOf(name);
  for (const need of ["表記", "価格", "走行距離", "年式"]) {
    if (idx(need) < 0) errors.push(`見出し「${need}」がありません`);
  }
  if (errors.length > 0) return { listings, errors };
  const get = (r: string[], name: string) => (idx(name) >= 0 ? (r[idx(name)] ?? "").trim() : "");
  rows.slice(1).forEach((r, i) => {
    const line = i + 2;
    const price = Number(get(r, "価格"));
    const mileage = Number(get(r, "走行距離"));
    const year = Number(get(r, "年式"));
    if (![price, mileage, year].every((n) => Number.isFinite(n) && n > 0)) {
      errors.push(`${line}行目: 価格・走行距離・年式は正の数で入力してください`);
      return;
    }
    const text = get(r, "表記");
    const m = matchGrades(text)[0];
    if (!m) {
      errors.push(`${line}行目: 「${text}」に合うグレードが見つかりません`);
      return;
    }
    listings.push(
      normalizeListing({
        id: `${idBase}-${i}`,
        gradeId: m.grade.id,
        sourceText: text,
        matchConfidence: m.confidence,
        url: get(r, "URL"),
        price, mileage, year,
        repaired: yes(get(r, "修復歴")),
        inspection: get(r, "車検"),
        warranty: yes(get(r, "保証")),
        location: get(r, "所在地"),
        listedAt: get(r, "掲載日"),
      }),
    );
  });
  return { listings, errors };
}
