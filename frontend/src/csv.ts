import { matchGrades } from "./matcher";
import { normalizeListing, type Listing } from "./listings";

// 取り込むCSVの列（1行目は見出し）。表記・価格・走行距離・年式は必須
export const CSV_HEADERS = ["表記", "価格", "走行距離", "年式", "URL", "修復歴", "車検", "保証", "所在地", "掲載日"];
export const CSV_SAMPLE = `${CSV_HEADERS.join(",")}\nトヨタ ハリアー Z 2.0,295,30000,2021,https://example.com/1,なし,2027-03,あり,東京都,2026-12-01`;

// 解析の途中経過
interface Scan {
  rows: string[][];
  row: string[];
  cell: string;
  quoted: boolean;
}

const endCell = (s: Scan) => {
  s.row.push(s.cell);
  s.cell = "";
};

const endRow = (s: Scan) => {
  endCell(s);
  if (s.row.some((c) => c.trim() !== "")) s.rows.push(s.row);
  s.row = [];
};

// クォート内の1文字を読む。先読みで進めた文字数を返す
function readQuotedChar(s: Scan, src: string, i: number): number {
  const ch = src[i];
  if (ch !== '"') {
    s.cell += ch;
    return 0;
  }
  if (src[i + 1] === '"') {
    s.cell += '"';
    return 1;
  }
  s.quoted = false;
  return 0;
}

// クォートの外の1文字を読む。先読みで進めた文字数を返す
function readPlainChar(s: Scan, src: string, i: number): number {
  const ch = src[i];
  if (ch === '"') {
    s.quoted = true;
    return 0;
  }
  if (ch === ",") {
    endCell(s);
    return 0;
  }
  if (ch === "\n" || ch === "\r") {
    endRow(s);
    return ch === "\r" && src[i + 1] === "\n" ? 1 : 0;
  }
  s.cell += ch;
  return 0;
}

// ダブルクォートと、クォート内の改行・カンマに対応した最小のCSV解析
export function parseCsv(text: string): string[][] {
  const s: Scan = { rows: [], row: [], cell: "", quoted: false };
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) i += s.quoted ? readQuotedChar(s, src, i) : readPlainChar(s, src, i);
  endRow(s);
  return s.rows;
}

const yes = (v: string) => ["あり", "有", "1", "true", "○", "yes"].includes(v.trim().toLowerCase());

// 「2026-12-01」の形で、実在する日付か（2026-13-45などは不可）
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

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
    const rawDate = get(r, "掲載日");
    const listedAt = isDate(rawDate) ? rawDate : "";
    if (rawDate !== "" && listedAt === "") errors.push(`${line}行目: 掲載日「${rawDate}」は日付として読めないため、空にしました（年-月-日の形で入力してください）`);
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
        listedAt,
      }),
    );
  });
  return { listings, errors };
}
