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
  priceHistory: PricePoint[]; // 価格履歴（在庫とは別に保持し、掲載終了後も残す）
  endedAt: string; // 掲載終了の日時（ISO）。掲載中は空
}

export interface PricePoint {
  price: number;
  at: string; // ISO
}

const KEY = "autopalette.listings";

let seq = 0;
// 登録のたびに変わるID。同じミリ秒に続けて登録しても重ならないよう、連番を付ける
export const newListingId = () => `${Date.now()}-${seq++}`;

// 古い形式（項目が少ない）で保存されたデータにも、既定値を補って読めるようにする
export function normalizeListing(raw: Partial<Listing> & Pick<Listing, "id" | "gradeId">): Listing {
  const now = new Date().toISOString();
  const base: Listing = {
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
    priceHistory: [],
    endedAt: "",
    ...raw,
  };
  // 履歴が空の古いデータには、現在の価格を最初の履歴として入れる
  return base.priceHistory.length > 0 || base.price === 0 ? base : { ...base, priceHistory: [{ price: base.price, at: base.collectedAt }] };
}

// 価格を更新する。価格が変わったときだけ履歴へ追加する
export function updatePrice(l: Listing, price: number, now: string): Listing {
  if (price === l.price) return { ...l, checkedAt: now };
  return { ...l, price, checkedAt: now, priceHistory: [...l.priceHistory, { price, at: now }] };
}

// 掲載状態を切り替える。掲載終了にした日時を残し、掲載中へ戻すと消す
export function setStatus(l: Listing, status: ListingStatus, now: string): Listing {
  return { ...l, status, checkedAt: now, endedAt: status === "掲載終了" ? now : "" };
}

// 掲載から（終了していれば終了までの）日数
export function daysListed(l: Listing, now: string): number {
  const start = Date.parse(l.listedAt || l.collectedAt);
  const end = Date.parse(l.status === "掲載終了" && l.endedAt ? l.endedAt : now);
  const days = Math.floor((end - start) / 86400000);
  return Number.isFinite(days) ? Math.max(0, days) : 0; // 日付が読めないときは、NaNを出さず0にする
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
