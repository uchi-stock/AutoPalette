import { GRADES, type Grade } from "./data";

export interface Match {
  grade: Grade;
  confidence: number; // 0〜1
}

// 全角・半角、大文字・小文字、空白の違いを吸収する
const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, "");

// 掲載の表記（例: 「トヨタ ハリアー Z 2.0 令和2年」）から、マスタのグレード候補を確信度つきで返す
export function matchGrades(text: string, grades: Grade[] = GRADES, limit = 3): Match[] {
  const t = norm(text);
  if (t === "") return [];
  const out: Match[] = [];
  for (const g of grades) {
    let score = 0;
    if (t.includes(norm(g.model))) score += 0.5;
    if (t.includes(norm(g.maker))) score += 0.15;
    if (t.includes(norm(g.generation))) score += 0.15;
    const tokens = g.grade.split(/\s+/).map(norm).filter(Boolean);
    if (tokens.length > 0) score += 0.2 * (tokens.filter((k) => t.includes(k)).length / tokens.length);
    // 車種名が一致していなければ候補にしない（グレード名だけの偶然の一致を避ける）
    if (!t.includes(norm(g.model))) continue;
    out.push({ grade: g, confidence: Math.min(1, Math.round(score * 100) / 100) });
  }
  return out.sort((a, b) => b.confidence - a.confidence).slice(0, limit);
}
