// ユーザーが登録した中古車（MVPではブラウザのlocalStorageに保存する）
export interface Listing {
  id: string;
  url: string;
  gradeId: string;
  price: number; // 支払総額 万円
  mileage: number; // 走行距離 km
  year: number; // 初度登録年
}

const KEY = "autopalette.listings";

export function loadListings(): Listing[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as Listing[]) : [];
  } catch {
    return [];
  }
}

export function saveListings(list: Listing[]): void {
  localStorage.setItem(KEY, JSON.stringify(list));
}
