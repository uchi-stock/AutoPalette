import type { Body } from "./data";
import type { Conditions } from "./filter";

// ひとこと（自然な文）から検索条件を読み取る。決まった言い回しだけを拾う簡易版で、読み取れた内容は必ず画面に出す
const BODY_WORDS: Body[] = ["SUV", "ワゴン", "ミニバン", "ハッチバック", "スポーツ"];

export interface Parsed {
  conditions: Partial<Conditions>;
  notes: string[]; // 読み取った条件（画面に表示して、利用者が確かめる）
}

const toMm = (v: number) => (v < 100 ? Math.round(v * 1000) : v); // 4.5 → 4500

export function parseQuery(input: string, nowYear = new Date().getFullYear()): Parsed {
  const t = input.normalize("NFKC");
  const conditions: Partial<Conditions> = {};
  const notes: string[] = [];
  const set = (c: Partial<Conditions>, note: string) => {
    Object.assign(conditions, c);
    notes.push(note);
  };

  const people = t.match(/(\d+)\s*人/);
  if (people) set({ minSeats: Number(people[1]) }, `定員${people[1]}名以上`);

  const cargo = t.match(/荷室\s*(\d+)\s*L?/i);
  if (cargo) set({ minCargo: Number(cargo[1]) }, `荷室${cargo[1]}L以上`);
  else if (/キャンプ|アウトドア|荷物|釣り|スキー/.test(t)) set({ minCargo: 450 }, "荷室450L以上（荷物を積む用途）");

  const len = t.match(/全長\s*(\d+(?:\.\d+)?)\s*(mm|m|メートル)?/i);
  if (len) set({ maxLength: toMm(Number(len[1])) }, `全長${toMm(Number(len[1]))}mm以下`);
  const wid = t.match(/全幅\s*(\d+(?:\.\d+)?)\s*(mm|m|メートル)?/i);
  if (wid) set({ maxWidth: toMm(Number(wid[1])) }, `全幅${toMm(Number(wid[1]))}mm以下`);

  const accel = t.match(/(\d+(?:\.\d+)?)\s*(?:[〜~\-]\s*(\d+(?:\.\d+)?))?\s*秒/);
  if (accel && /加速|0\s*[-〜~]?\s*100|ゼロヒャク/.test(t)) {
    const hi = Number(accel[2] ?? accel[1]);
    set({ maxAccel: hi }, `0-100km/h ${hi}秒以下`);
  }

  const age = t.match(/(\d+)\s*(?:[〜~\-]\s*(\d+))?\s*年落ち/);
  if (age) {
    const lo = Number(age[1]);
    const hi = Number(age[2] ?? age[1]);
    set({ minReleaseYear: nowYear - hi, usedAge: Math.round((lo + hi) / 2) }, `${lo === hi ? lo : `${lo}〜${hi}`}年落ち（発売${nowYear - hi}年以降）`);
  }

  const budget = t.match(/(\d+(?:\.\d+)?)\s*万/);
  if (budget) {
    const v = Number(budget[1]);
    if (/中古/.test(t) || age) set({ maxUsedPrice: v }, `中古の予算${v}万円以下（概算）`);
    else set({ maxNewPrice: v }, `新車価格${v}万円以下`);
  }

  const bodies = BODY_WORDS.filter((b) => t.includes(b));
  if (bodies.length > 0) set({ bodies }, `ボディ ${bodies.join("/")}`);

  return { conditions, notes };
}
