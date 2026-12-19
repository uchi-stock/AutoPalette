// ユーザーが登録した中古車（MVPではブラウザのlocalStorageに保存する）
export type ListingStatus = "掲載中" | "掲載終了";

export interface Listing {
  id: string;
  url: string;
  gradeId: string;
  price: number; // 支払総額 万円
  mileage: number; // 走行距離 km
  year: number; // 初度登録年
  repaired: boolean; // 修復歴あり
  inspection: string; // 車検有効期限（年-月）。空なら未入力
  warranty: boolean; // 保証あり
  location: string; // 販売店所在地
  listedAt: string; // 掲載日（年-月-日）。空なら未入力
  collectedAt: string; // 取得日時（ISO）
  checkedAt: string; // 最終確認日時（ISO）
  status: ListingStatus;
  sourceText: string; // 掲載の元の表記（紐付けの元データ）
  matchConfidence: number; // 紐付けの確信度 0〜1（手で選んだ場合は1）
}

const KEY = "autopalette.listings";

// 古い形式（項目が少ない）で保存されたデータにも、既定値を補って読めるようにする
export function normalizeListing(raw: Partial<Listing> & Pick<Listing, "id" | "gradeId">): Listing {
  const now = new Date().toISOString();
  return {
    url: "",
    price: 0,
    mileage: 0,
    year: 0,
    repaired: false,
    inspection: "",
    warranty: false,
    location: "",
    listedAt: "",
    collectedAt: now,
    checkedAt: now,
    status: "掲載中",
    sourceText: "",
    matchConfidence: 1,
    ...raw,
  };
}

export function loadListings(): Listing[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as Listing[]).map(normalizeListing) : [];
  } catch {
    return [];
  }
}

export function saveListings(list: Listing[]): void {
  localStorage.setItem(KEY, JSON.stringify(list));
}
