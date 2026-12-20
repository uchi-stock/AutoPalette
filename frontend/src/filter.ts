import type { Body, Grade } from "./data";

export interface Conditions {
  minSeats: number | null;
  minCargo: number | null;
  maxLength: number | null;
  maxWidth: number | null;
  maxAccel: number | null;
  maxNewPrice: number | null;
  minReleaseYear: number | null; // 発売年（以降）
  bodies: Body[]; // 空なら全ボディ
}

export const EMPTY_CONDITIONS: Conditions = {
  minSeats: null,
  minCargo: null,
  maxLength: null,
  maxWidth: null,
  maxAccel: null,
  maxNewPrice: null,
  minReleaseYear: null,
  bodies: [],
};

// 条件に合うグレードを、新車価格の安い順で返す。nullの条件は無視する
export function searchGrades(grades: Grade[], c: Conditions): Grade[] {
  return grades
    .filter(
      (g) =>
        (c.minSeats === null || g.seats >= c.minSeats) &&
        (c.minCargo === null || (g.cargo !== null && g.cargo >= c.minCargo)) &&
        (c.maxLength === null || g.length <= c.maxLength) &&
        (c.maxWidth === null || g.width <= c.maxWidth) &&
        (c.maxAccel === null || (g.accel !== null && g.accel <= c.maxAccel)) &&
        (c.maxNewPrice === null || (g.newPrice !== null && g.newPrice <= c.maxNewPrice)) &&
        (c.minReleaseYear === null || Number(g.release.slice(0, 4)) >= c.minReleaseYear) &&
        (c.bodies.length === 0 || c.bodies.includes(g.body)),
    )
    .sort((a, b) => (a.newPrice ?? Infinity) - (b.newPrice ?? Infinity));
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
  if (c.minCargo !== null) r.push(`荷室${g.cargo}L`);
  if (c.maxLength !== null) r.push(`全長${g.length}mm`);
  if (c.maxWidth !== null) r.push(`全幅${g.width}mm`);
  if (c.maxAccel !== null) r.push(`0-100km/h ${g.accel}秒`);
  if (c.maxNewPrice !== null) r.push(`新車約${g.newPrice}万円`);
  if (c.minReleaseYear !== null) r.push(`発売${g.release}`);
  if (c.bodies.length > 0) r.push(g.body);
  return r;
}

export interface Check {
  label: string;
  ok: boolean;
}

// 指定した条件ごとに、その車が満たしているかを返す（満たさないものも含む）
export function evaluate(g: Grade, c: Conditions): Check[] {
  const r: Check[] = [];
  if (c.minSeats !== null) r.push({ label: `定員${c.minSeats}名以上`, ok: g.seats >= c.minSeats });
  if (c.minCargo !== null) r.push({ label: `荷室${c.minCargo}L以上`, ok: g.cargo !== null && g.cargo >= c.minCargo });
  if (c.maxLength !== null) r.push({ label: `全長${c.maxLength}mm以下`, ok: g.length <= c.maxLength });
  if (c.maxWidth !== null) r.push({ label: `全幅${c.maxWidth}mm以下`, ok: g.width <= c.maxWidth });
  if (c.maxAccel !== null) r.push({ label: `0-100km/h ${c.maxAccel}秒以下`, ok: g.accel !== null && g.accel <= c.maxAccel });
  if (c.maxNewPrice !== null) r.push({ label: `新車${c.maxNewPrice}万円以下`, ok: g.newPrice !== null && g.newPrice <= c.maxNewPrice });
  if (c.minReleaseYear !== null) r.push({ label: `発売${c.minReleaseYear}年以降`, ok: Number(g.release.slice(0, 4)) >= c.minReleaseYear });
  if (c.bodies.length > 0) r.push({ label: `ボディ${c.bodies.join("/")}`, ok: c.bodies.includes(g.body) });
  return r;
}
