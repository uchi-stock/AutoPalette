import type { Body, Grade } from "./data";

export interface Conditions {
  minSeats: number | null;
  minCargo: number | null;
  maxLength: number | null;
  maxWidth: number | null;
  maxAccel: number | null;
  maxNewPrice: number | null;
  bodies: Body[]; // 空なら全ボディ
}

export const EMPTY_CONDITIONS: Conditions = {
  minSeats: null,
  minCargo: null,
  maxLength: null,
  maxWidth: null,
  maxAccel: null,
  maxNewPrice: null,
  bodies: [],
};

// 条件に合うグレードを、新車価格の安い順で返す。nullの条件は無視する
export function searchGrades(grades: Grade[], c: Conditions): Grade[] {
  return grades
    .filter(
      (g) =>
        (c.minSeats === null || g.seats >= c.minSeats) &&
        (c.minCargo === null || g.cargo >= c.minCargo) &&
        (c.maxLength === null || g.length <= c.maxLength) &&
        (c.maxWidth === null || g.width <= c.maxWidth) &&
        (c.maxAccel === null || g.accel <= c.maxAccel) &&
        (c.maxNewPrice === null || g.newPrice <= c.maxNewPrice) &&
        (c.bodies.length === 0 || c.bodies.includes(g.body)),
    )
    .sort((a, b) => a.newPrice - b.newPrice);
}
