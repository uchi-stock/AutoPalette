import type { Body } from "./data";
import type { Conditions } from "./filter";

// ひとこと（自然な文）から検索条件を読み取る。決まった言い回しだけを拾う簡易版で、読み取れた内容は必ず画面に出す
const BODY_WORDS: Body[] = ["SUV", "ワゴン", "ミニバン", "ハッチバック", "スポーツ"];

export interface Parsed {
  conditions: Partial<Conditions>;
  notes: string[]; // 読み取った条件（画面に表示して、利用者が確かめる）
}

// 読み取れた条件と、画面に出す説明
type Hit = [Partial<Conditions>, string];
type Reader = (t: string, nowYear: number) => Hit | null;

const toMm = (v: number) => (v < 100 ? Math.round(v * 1000) : v); // 4.5 → 4500

// 空白・桁数に上限を付け、正規表現の実行時間が入力の長さで膨らまないようにする
const SEATS = /(\d{1,3})\s{0,3}人/;
const CARGO = /荷室\s{0,3}(\d{1,4})\s{0,3}L?/i;
const LENGTH = /全長\s{0,3}(\d{1,5}(?:\.\d{1,2})?)/;
const WIDTH = /全幅\s{0,3}(\d{1,5}(?:\.\d{1,2})?)/;
const ACCEL = /(\d{1,3}(?:\.\d{1,2})?)\s{0,3}(?:[〜~-]\s{0,3}(\d{1,3}(?:\.\d{1,2})?))?\s{0,3}秒/;
const ACCEL_WORDS = /加速|0\s{0,3}[-〜~]?\s{0,3}100|ゼロヒャク/;
const AGE = /(\d{1,2})\s{0,3}(?:[〜~-]\s{0,3}(\d{1,2}))?\s{0,3}年落ち/;
const BUDGET = /(\d{1,5}(?:\.\d{1,2})?)\s{0,3}万/;

const readSeats: Reader = (t) => {
  const m = SEATS.exec(t);
  return m ? [{ minSeats: Number(m[1]) }, `定員${m[1]}名以上`] : null;
};

const readCargo: Reader = (t) => {
  const m = CARGO.exec(t);
  if (m) return [{ minCargo: Number(m[1]) }, `荷室${m[1]}L以上`];
  if (/キャンプ|アウトドア|荷物|釣り|スキー/.test(t)) return [{ minCargo: 450 }, "荷室450L以上（荷物を積む用途）"];
  return null;
};

const readLength: Reader = (t) => {
  const m = LENGTH.exec(t);
  return m ? [{ maxLength: toMm(Number(m[1])) }, `全長${toMm(Number(m[1]))}mm以下`] : null;
};

const readWidth: Reader = (t) => {
  const m = WIDTH.exec(t);
  return m ? [{ maxWidth: toMm(Number(m[1])) }, `全幅${toMm(Number(m[1]))}mm以下`] : null;
};

const readAccel: Reader = (t) => {
  const m = ACCEL.exec(t);
  if (!m || !ACCEL_WORDS.test(t)) return null;
  const hi = Number(m[2] ?? m[1]);
  return [{ maxAccel: hi }, `0-100km/h ${hi}秒以下`];
};

const readAge: Reader = (t, nowYear) => {
  const m = AGE.exec(t);
  if (!m) return null;
  const lo = Number(m[1]);
  const hi = Number(m[2] ?? m[1]);
  const span = lo === hi ? String(lo) : `${lo}〜${hi}`;
  return [{ minReleaseYear: nowYear - hi, usedAge: Math.round((lo + hi) / 2) }, `${span}年落ち（発売${nowYear - hi}年以降）`];
};

const readBudget: Reader = (t) => {
  const m = BUDGET.exec(t);
  if (!m) return null;
  const v = Number(m[1]);
  if (/中古/.test(t) || AGE.test(t)) return [{ maxUsedPrice: v }, `中古の予算${v}万円以下（概算）`];
  return [{ maxNewPrice: v }, `新車価格${v}万円以下`];
};

const readBodies: Reader = (t) => {
  const bodies = BODY_WORDS.filter((b) => t.includes(b));
  return bodies.length > 0 ? [{ bodies }, `ボディ ${bodies.join("/")}`] : null;
};

// 画面に出す説明の順序は、この並びで決まる
const READERS: Reader[] = [readSeats, readCargo, readLength, readWidth, readAccel, readAge, readBudget, readBodies];

export function parseQuery(input: string, nowYear = new Date().getFullYear()): Parsed {
  const t = input.normalize("NFKC");
  const conditions: Partial<Conditions> = {};
  const notes: string[] = [];
  for (const read of READERS) {
    const hit = read(t, nowYear);
    if (!hit) continue;
    Object.assign(conditions, hit[0]);
    notes.push(hit[1]);
  }
  return { conditions, notes };
}
