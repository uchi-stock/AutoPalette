import { GRADES, PRICE_FETCHED, SOURCE_NOTE, type Grade, type Source } from "./data";
import type { evaluate } from "./filter";
import type { matchGrades } from "./matcher";

export const num = (v: string): number | null => (v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));
export const gradeById = (id: string): Grade => GRADES.find((g) => g.id === id) ?? GRADES[0];

// 新車価格の表示。値が資料に無ければ「—」。公式の価格は「約」を付けない
export function newPriceText(g: Grade): string {
  if (g.newPrice === null) return "—";
  return g.priceSource === "official" ? `${g.newPrice}万円` : `約${g.newPrice}万円`;
}

// 出どころを項目ごとに示す対象
export type SourceField = "newPrice" | "power" | "torque" | "weight" | "kmpl" | "cargo" | "accel" | "battery" | "evRange";
export interface FieldSource { kind: Source | "none"; note: string }

// 項目ごとの値の出どころ。値がnullなら、行の種類によらずnone。新車価格だけは、行ではなくpriceSourceで決める
export function fieldSource(g: Grade, field: SourceField): FieldSource {
  if (g[field] === null) return { kind: "none", note: "" };
  const kind = field === "newPrice" ? g.priceSource : g.source;
  if (kind === "sample") return { kind, note: SOURCE_NOTE.sample };
  return { kind, note: field === "newPrice" ? `${PRICE_FETCHED}取得` : (g.sourceNote ?? SOURCE_NOTE.official) };
}

// 「希望条件との合致」の表示。確かめられた項目だけで数え、不明な項目は別に示す
export function matchSummary(checks: ReturnType<typeof evaluate>): string {
  const known = checks.filter((c) => !c.unknown);
  const ng = known.filter((c) => !c.ok).map((c) => c.label);
  const unk = checks.filter((c) => c.unknown).map((c) => c.label);
  const lack = ng.length > 0 ? `（不足: ${ng.join("、")}）` : "";
  const unknown = unk.length > 0 ? `（不明: ${unk.join("、")}）` : "";
  return `${known.length - ng.length}/${known.length}${lack}${unknown}`;
}

// 同車種の登録平均との差の表示
export function diffText(d: number | null): string {
  if (d === null) return "比較相手なし";
  const sign = d > 0 ? "+" : "";
  return `${sign}${d}万円`;
}

// 登録するグレードと確信度を決める。手で選んだ場合はその候補の確信度、選んでいなければ先頭の候補の確信度。候補が無ければ1
export function resolveMatch(candidates: ReturnType<typeof matchGrades>, chosen: string | null, fallbackId: string): { id: string; confidence: number } {
  const picked = chosen ? candidates.find((m) => m.grade.id === chosen) : candidates[0];
  return { id: chosen ?? candidates[0]?.grade.id ?? fallbackId, confidence: picked?.confidence ?? 1 };
}
