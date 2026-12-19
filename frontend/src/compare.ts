import { GRADES } from "./data";
import type { Listing } from "./listings";

const modelOf = (gradeId: string) => {
  const g = GRADES.find((x) => x.id === gradeId);
  return g ? `${g.maker} ${g.model}` : "";
};

// 同じ車種の他の登録車両の平均価格との差（万円）。比べる相手がいなければnull
export function priceDiffFromPeers(l: Listing, all: Listing[]): number | null {
  const peers = all.filter((x) => x.id !== l.id && modelOf(x.gradeId) === modelOf(l.gradeId) && x.price > 0);
  if (peers.length === 0) return null;
  const avg = peers.reduce((sum, x) => sum + x.price, 0) / peers.length;
  return Math.round(l.price - avg);
}

// 走行1万kmあたりの価格（万円）。走行距離が0または不明ならnull
export function pricePerTenThousandKm(l: Listing): number | null {
  return l.mileage > 0 ? Math.round((l.price / (l.mileage / 10000)) * 10) / 10 : null;
}
