import type { Body, Grade } from "./data";

export interface Conditions {
  minSeats: number | null;
  minCargo: number | null;
  maxLength: number | null;
  maxWidth: number | null;
  maxAccel: number | null;
  maxNewPrice: number | null;
  maxUsedPrice: number | null; // 中古の予算（以下）万円。新車価格×残価率の概算で比べる
  usedAge: number; // 何年落ちとして中古相場を見積もるか
  minReleaseYear: number | null; // 発売年（以降）
  bodies: Body[]; // 空なら全ボディ
  sort: SortKey; // 並び順
}

export type SortKey = "price" | "release" | "kmpl";
export const SORT_LABELS: Record<SortKey, string> = { price: "新車価格の安い順", release: "世代の新しい順", kmpl: "燃費の良い順" };

export const EMPTY_CONDITIONS: Conditions = {
  minSeats: null,
  minCargo: null,
  maxLength: null,
  maxWidth: null,
  maxAccel: null,
  maxNewPrice: null,
  maxUsedPrice: null,
  usedAge: 4,
  minReleaseYear: null,
  bodies: [],
  sort: "price",
};

// 年落ちごとの残価率（新車価格に対する中古相場の割合）。実データではなく、検証用の仮定
const RESIDUAL: Record<number, number> = { 1: 0.8, 2: 0.7, 3: 0.62, 4: 0.55, 5: 0.48, 6: 0.42, 7: 0.37 };
export const USED_AGES = [1, 2, 3, 4, 5, 6, 7];

// 新車価格と年落ちから、中古相場の目安（万円）を概算する。新車価格が無ければnull
export function estimateUsedPrice(newPrice: number | null, age: number): number | null {
  if (newPrice === null) return null;
  return Math.round(newPrice * (RESIDUAL[age] ?? RESIDUAL[7]));
}

const usedOk = (g: Grade, c: Conditions) => {
  const e = estimateUsedPrice(g.newPrice, c.usedAge);
  return e !== null && c.maxUsedPrice !== null && e <= c.maxUsedPrice;
};

// 条件が付いているのに、値が資料に無く、満たすか確かめられない項目を返す（公式の行は荷室・加速が空欄）
export function unknownFields(g: Grade, c: Conditions): string[] {
  const u: string[] = [];
  if (c.minCargo !== null && g.cargo === null) u.push("荷室容量");
  if (c.maxAccel !== null && g.accel === null) u.push("0-100km/h加速");
  if ((c.maxNewPrice !== null || c.maxUsedPrice !== null) && g.newPrice === null) u.push("新車価格");
  return u;
}

// 条件に合うグレードを、指定の順（初期は新車価格の安い順）で返す。nullの条件は無視する。
// 値が資料に無く、確かめられない項目は「不明」として候補に残す。同じ値のときは新車価格の安い順
// 下限・上限の判定。値が資料に無い（null）項目は、確かめられないので、候補に残す
const geOk = (min: number | null, v: number | null) => min === null || v === null || v >= min;
const leOk = (max: number | null, v: number | null) => max === null || v === null || v <= max;

const sizeOk = (g: Grade, c: Conditions) =>
  geOk(c.minSeats, g.seats) && geOk(c.minCargo, g.cargo) && leOk(c.maxLength, g.length) && leOk(c.maxWidth, g.width) && leOk(c.maxAccel, g.accel);

const priceOk = (g: Grade, c: Conditions) => leOk(c.maxNewPrice, g.newPrice) && (c.maxUsedPrice === null || g.newPrice === null || usedOk(g, c));

const matches = (g: Grade, c: Conditions) =>
  sizeOk(g, c) && priceOk(g, c) && geOk(c.minReleaseYear, Number(g.release.slice(0, 4))) && (c.bodies.length === 0 || c.bodies.includes(g.body));

export function searchGrades(grades: Grade[], c: Conditions): Grade[] {
  return grades
    .filter((g) => matches(g, c))
    .sort((a, b) => {
      const byPrice = (a.newPrice ?? Infinity) - (b.newPrice ?? Infinity);
      if (c.sort === "release") return b.release.localeCompare(a.release) || byPrice;
      if (c.sort === "kmpl") return b.kmpl - a.kmpl || byPrice;
      return byPrice;
    });
}

// 用途のプリセット。押すと条件がまとめて入る
export interface Preset {
  label: string;
  hint: string;
  conditions: Partial<Conditions>;
}

export const PRESETS: Preset[] = [
  { label: "家族でキャンプ", hint: "5人以上・荷室450L以上・SUV/ワゴン", conditions: { minSeats: 5, minCargo: 450, bodies: ["SUV", "ワゴン"] } },
  { label: "大人数で移動", hint: "7人以上", conditions: { minSeats: 7 } },
  { label: "狭い道・駐車場重視", hint: "全長4.5m以下・全幅1.8m以下", conditions: { maxLength: 4500, maxWidth: 1800 } },
  { label: "走りを楽しむ", hint: "0-100km/h 8秒以内", conditions: { maxAccel: 8 } },
  { label: "3〜5年落ち中心", hint: "発売が2021年以降", conditions: { minReleaseYear: 2021 } },
];

export function applyPreset(current: Conditions, preset: Preset): Conditions {
  return { ...current, ...preset.conditions };
}

// その車が、指定した条件のどれを満たしているか（表示用の理由）
export function reasons(g: Grade, c: Conditions): string[] {
  const r: string[] = [];
  if (c.minSeats !== null) r.push(`定員${g.seats}名`);
  if (c.minCargo !== null && g.cargo !== null) r.push(`荷室${g.cargo}L`);
  if (c.maxLength !== null) r.push(`全長${g.length}mm`);
  if (c.maxWidth !== null) r.push(`全幅${g.width}mm`);
  if (c.maxAccel !== null && g.accel !== null) r.push(`0-100km/h ${g.accel}秒`);
  if (c.maxNewPrice !== null && g.newPrice !== null) r.push(`新車約${g.newPrice}万円`);
  if (c.maxUsedPrice !== null && g.newPrice !== null) r.push(`中古相場の目安 約${estimateUsedPrice(g.newPrice, c.usedAge)}万円（${c.usedAge}年落ち・概算）`);
  if (c.minReleaseYear !== null) r.push(`発売${g.release}`);
  if (c.bodies.length > 0) r.push(g.body);
  for (const f of unknownFields(g, c)) r.push(`${f}は不明`);
  return r;
}

export interface Check {
  label: string;
  ok: boolean;
  unknown?: boolean; // 値が資料に無く、満たすか確かめられない
}

// 指定した条件ごとに、その車が満たしているかを返す（満たさないものも含む）
export function evaluate(g: Grade, c: Conditions): Check[] {
  const r: Check[] = [];
  if (c.minSeats !== null) r.push({ label: `定員${c.minSeats}名以上`, ok: g.seats >= c.minSeats });
  if (c.minCargo !== null) r.push({ label: `荷室${c.minCargo}L以上`, ok: g.cargo !== null && g.cargo >= c.minCargo, unknown: g.cargo === null });
  if (c.maxLength !== null) r.push({ label: `全長${c.maxLength}mm以下`, ok: g.length <= c.maxLength });
  if (c.maxWidth !== null) r.push({ label: `全幅${c.maxWidth}mm以下`, ok: g.width <= c.maxWidth });
  if (c.maxAccel !== null) r.push({ label: `0-100km/h ${c.maxAccel}秒以下`, ok: g.accel !== null && g.accel <= c.maxAccel, unknown: g.accel === null });
  if (c.maxNewPrice !== null) r.push({ label: `新車${c.maxNewPrice}万円以下`, ok: g.newPrice !== null && g.newPrice <= c.maxNewPrice, unknown: g.newPrice === null });
  if (c.maxUsedPrice !== null) r.push({ label: `中古${c.maxUsedPrice}万円以下（${c.usedAge}年落ち・概算）`, ok: usedOk(g, c), unknown: g.newPrice === null });
  if (c.minReleaseYear !== null) r.push({ label: `発売${c.minReleaseYear}年以降`, ok: Number(g.release.slice(0, 4)) >= c.minReleaseYear });
  if (c.bodies.length > 0) r.push({ label: `ボディ${c.bodies.join("/")}`, ok: c.bodies.includes(g.body) });
  return r;
}
