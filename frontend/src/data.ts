// 車両マスタ（サンプル）。数値はすべて概算で、検証用のダミーとして扱う。
// 確定データではなく「このUIで探す・比較する価値があるか」を確かめるための仮データ。
export type Body = "SUV" | "ワゴン" | "ミニバン" | "ハッチバック" | "スポーツ";

export interface Grade {
  id: string;
  maker: string;
  model: string;
  generation: string;
  grade: string;
  body: Body;
  length: number; // 全長 mm
  width: number; // 全幅 mm
  height: number; // 全高 mm
  seats: number; // 乗車定員
  cargo: number | null; // 荷室容量 L（概算）。公式諸元表に無いものはnull
  drive: "FF" | "FR" | "4WD";
  accel: number | null; // 0-100km/h 加速 秒（概算）。公式諸元表に無いものはnull
  kmpl: number; // WLTC燃費 km/L（概算）
  newPrice: number | null; // 新車価格 万円（概算）。公式諸元表に無いものはnull
  release: string; // 発売日（年-月、世代の発売時期・概算）
  fuel: Fuel; // 燃料・動力
  power: number; // 最高出力 ps（概算）
  evRange: number | null; // 充電電力使用時走行距離 km（プラグインレンジ、WLTC）。プラグインハイブリッド車で、諸元表から特定できた行だけ。他はnull
  battery: number | null; // 駆動用電池の総電力量 kWh。プラグインハイブリッド車で、諸元表から特定できた行だけ。他はnull
  torque: number | null; // エンジンの最大トルク N・m。公式の行は、諸元表のエンジン欄の値。サンプルや、値を確かめていない行はnull
  weight: number; // 車両重量 kg（概算）
  wheelbase: number; // ホイールベース mm（概算）
  clearance: number; // 最低地上高 mm（概算）
  source: Source; // 数値の出どころ
  priceSource: Source; // 新車価格だけの出どころ（行はサンプルでも、価格だけ公式のことがある）
  sourceNote?: string; // 出典の詳細（資料の版・取得日）。無ければSOURCE_NOTEの既定の文言を出す
}

// 数値の出どころ。sampleは概算のダミー、officialはメーカー公式の諸元表から転記
export type Source = "sample" | "official";
export const SOURCE_NOTE: Record<Source, string> = {
  sample: "概算のサンプル値",
  official: "出典: トヨタ公式 主要諸元表・価格（税込）",
};

// 出典の詳細の組み立て。諸元表の版は車種ごと、価格は取得日を持つ（価格は改定されるため）
export const PRICE_FETCHED = "2026-12-20";
const officialNote = (model: string, specVersion: string) =>
  `出典: トヨタ公式 主要諸元表（${model} ${specVersion}）・価格はトヨタ公式サイト（税込・${PRICE_FETCHED}取得）`;

export type Fuel = "ガソリン" | "ハイブリッド" | "ディーゼル" | "EV";

// 追加の諸元（rowsと同じ並び。概算のサンプル値）[燃料, 最高出力ps, 車両重量kg, ホイールベースmm, 最低地上高mm]
type Extra = [Fuel, number, number, number, number];
const extras: Extra[] = [
  ["ガソリン", 190, 1640, 2700, 210],
  ["ハイブリッド", 145, 1650, 2670, 220],
  ["ガソリン", 147, 1500, 2705, 205],
  ["ハイブリッド", 131, 1380, 2610, 185],
  ["ガソリン", 177, 1550, 2670, 145],
  ["ガソリン", 185, 1700, 2745, 213],
  ["ガソリン", 150, 1750, 2890, 155],
  ["ハイブリッド", 136, 1800, 2870, 150],
  ["ガソリン", 118, 1330, 2740, 140],
  ["ディーゼル", 145, 1900, 2850, 185],
  ["ガソリン", 140, 970, 2450, 120],
  ["ガソリン", 156, 1370, 2725, 135],
  ["ガソリン", 330, 1430, 2735, 125],
];

type Row = [string, string, string, string, Body, number, number, number, number, number, Grade["drive"], number, number, number, string];

const rows: Row[] = [
  ["マツダ", "CX-5", "KF", "25S Lパッケージ AWD", "SUV", 4545, 1840, 1690, 5, 505, "4WD", 9.5, 13.0, 330, "2017-02"],
  ["スバル", "フォレスター", "SK", "アドバンス", "SUV", 4640, 1815, 1715, 5, 520, "4WD", 10.5, 14.0, 310, "2018-07"],
  ["日産", "エクストレイル", "T32", "20X", "SUV", 4690, 1820, 1740, 5, 565, "4WD", 11.0, 14.7, 300, "2013-12"],
  ["ホンダ", "ヴェゼル", "RU", "e:HEV Z", "SUV", 4330, 1790, 1580, 5, 335, "FF", 9.5, 25.0, 330, "2021-04"],
  ["スバル", "レヴォーグ", "VN", "GT-H", "ワゴン", 4755, 1795, 1500, 5, 561, "4WD", 7.5, 13.6, 400, "2020-10"],
  ["スバル", "アウトバック", "BT", "X-BREAK", "ワゴン", 4870, 1875, 1675, 5, 561, "4WD", 9.0, 13.0, 420, "2021-10"],
  ["ホンダ", "ステップワゴン", "RP", "スパーダ", "ミニバン", 4830, 1750, 1840, 7, 300, "FF", 10.0, 15.0, 340, "2022-05"],
  ["日産", "セレナ", "C28", "e-POWER ハイウェイスターV", "ミニバン", 4690, 1695, 1870, 8, 300, "FF", 9.0, 18.0, 330, "2022-11"],
  ["ホンダ", "フリード", "GB5", "G", "ミニバン", 4265, 1695, 1710, 6, 300, "FF", 11.5, 17.0, 250, "2016-09"],
  ["三菱", "デリカD:5", "CV1W", "P ディーゼル", "ミニバン", 4800, 1795, 1875, 7, 350, "4WD", 11.0, 12.6, 430, "2007-01"],
  ["スズキ", "スイフトスポーツ", "ZC33S", "MT", "スポーツ", 3890, 1735, 1500, 5, 265, "FF", 7.0, 15.0, 190, "2017-09"],
  ["マツダ", "マツダ3ファストバック", "BP", "20S", "ハッチバック", 4460, 1795, 1440, 5, 295, "FF", 10.5, 15.0, 270, "2019-05"],
  ["ホンダ", "シビックタイプR", "FL5", "標準", "スポーツ", 4595, 1890, 1405, 4, 410, "FF", 5.4, 12.5, 500, "2022-09"],
];

// --- 階層構造: メーカー → 車種 → 世代（型式・年式） → グレード → 諸元 ---
export interface Maker { id: string; name: string }
export interface Model { id: string; makerId: string; name: string; body: Body }
export interface Generation { id: string; modelId: string; code: string; release: string } // code=型式・世代名、release=発売年月
export interface Spec {
  length: number; width: number; height: number; seats: number; cargo: number | null;
  drive: Grade["drive"]; accel: number | null; kmpl: number; newPrice: number | null;
  fuel: Fuel; power: number; evRange: number | null; battery: number | null; torque: number | null; weight: number; wheelbase: number; clearance: number;
  source: Source;
  priceSource: Source;
  sourceNote?: string;
}
export interface GradeRecord { id: string; generationId: string; name: string; spec: Spec }

export const MAKERS: Maker[] = [];
export const MODELS: Model[] = [];
export const GENERATIONS: Generation[] = [];
export const GRADE_RECORDS: GradeRecord[] = [];

// 表に同じものがあればそれを返し、無ければ連番のIDで追加して返す
function findOrAdd<T extends { id: string }>(list: T[], match: (x: T) => boolean, make: (id: string) => T, prefix: string): T {
  const found = list.find(match);
  if (found) return found;
  const created = make(`${prefix}${list.length + 1}`);
  list.push(created);
  return created;
}

// 1グレードを、メーカー・車種・世代の表へ登録する。重複するメーカー・車種・世代は1件にまとめる
function addGrade(maker: string, model: string, body: Body, gen: string, release: string, grade: string, spec: Spec) {
  const mk = findOrAdd(MAKERS, (m) => m.name === maker, (id) => ({ id, name: maker }), "m");
  const md = findOrAdd(MODELS, (m) => m.makerId === mk.id && m.name === model, (id) => ({ id, makerId: mk.id, name: model, body }), "d");
  const gn = findOrAdd(GENERATIONS, (g) => g.modelId === md.id && g.code === gen, (id) => ({ id, modelId: md.id, code: gen, release }), "n");
  GRADE_RECORDS.push({ id: `g${GRADE_RECORDS.length + 1}`, generationId: gn.id, name: grade, spec });
}

rows.forEach((r, i) => {
  const ex = extras[i];
  addGrade(r[0], r[1], r[4], r[2], r[14], r[3], {
    length: r[5], width: r[6], height: r[7], seats: r[8], cargo: r[9], drive: r[10], accel: r[11], kmpl: r[12], newPrice: r[13],
    fuel: ex[0], power: ex[1], evRange: null, battery: null, torque: null, weight: ex[2], wheelbase: ex[3], clearance: ex[4], source: "sample",
    priceSource: "sample",
  });
});

// 公式の行の、エンジンの最大トルク（N・m）。キーは「車種|エンジンの最高出力ps」。値は、各諸元表のエンジン欄（〈ネット〉）から転記した。
// モーターのトルクは含めない。RAV4は、ハイブリッド車とプラグインハイブリッド車でエンジンが違い、行の出力から特定できないため入れない
const ENGINE_TORQUE: Record<string, number> = {
  "シエンタ|91": 120, "シエンタ|120": 145, "アクア|91": 120, "ヴォクシー|98": 142, "ノア|98": 142, "GR86|235": 250,
  "ハリアー|178": 221, "カローラツーリング|98": 142, "ヤリスクロス|91": 120, "ヤリスクロス|120": 145,
  "プリウス|154": 188, "プリウス|155": 188, "プリウス|98": 142, "カローラクロス|98": 142,
  "ルーミー|98": 140, "ルーミー|69": 92, "ライズ|82": 105, "ライズ|87": 113, "ライズ|98": 140,
  "アルファード|177": 219, "アルファード|190": 236, "アルファード|170": 232,
};
const engineTorque = (model: string, power: number): number | null => ENGINE_TORQUE[`${model}|${power}`] ?? null;

// メーカー公式の諸元表から転記した行（トヨタ シエンタ 10系・2WD）。
// 諸元表に無い項目（0-100km/h加速・荷室容量）はnull。新車価格は公式サイトの税込価格。E-Four（4WD）は未収録。
// 発売年月は世代の発売時期（公式諸元表の記載ではない）。
// [グレード名, 定員, 燃料, 最高出力ps, 車両重量kg, WLTC燃費km/L, メーカー希望小売価格(税込・万円)]
// 価格はトヨタ公式サイト（シエンタ 価格・グレード）の税込価格。諸元表PDFには価格が無い
type Official = [string, number, Fuel, number, number, number, number];
const SIENTA: Official[] = [
  ["ハイブリッド Z 7人乗り", 7, "ハイブリッド", 91, 1370, 27.6, 318.3],
  ["ハイブリッド Z 5人乗り", 5, "ハイブリッド", 91, 1350, 28.0, 314.3],
  ["ハイブリッド G 7人乗り", 7, "ハイブリッド", 91, 1360, 27.6, 287.4],
  ["ハイブリッド G 5人乗り", 5, "ハイブリッド", 91, 1340, 28.0, 283.4],
  ["ハイブリッド X 7人乗り", 7, "ハイブリッド", 91, 1350, 28.0, 254.4],
  ["ハイブリッド X 5人乗り", 5, "ハイブリッド", 91, 1330, 28.4, 250.5],
  ["ガソリン Z 7人乗り", 7, "ガソリン", 120, 1310, 18.0, 280.3],
  ["ガソリン Z 5人乗り", 5, "ガソリン", 120, 1290, 18.2, 276.3],
  ["ガソリン G 7人乗り", 7, "ガソリン", 120, 1310, 18.0, 252.7],
  ["ガソリン G 5人乗り", 5, "ガソリン", 120, 1290, 18.2, 248.7],
  ["ガソリン X 7人乗り", 7, "ガソリン", 120, 1300, 18.0, 218.6],
  ["ガソリン X 5人乗り", 5, "ガソリン", 120, 1280, 18.2, 214.6],
];
for (const [name, seats, fuel, power, weight, kmpl, newPrice] of SIENTA) {
  addGrade("トヨタ", "シエンタ", "ミニバン", "10系", "2022-08", name, {
    length: 4260, width: 1695, height: 1695, seats, cargo: null, drive: "FF", accel: null, kmpl, newPrice,
    fuel, power, evRange: null, battery: null, torque: engineTorque("シエンタ", power), weight, wheelbase: 2750, clearance: 140, source: "official", priceSource: "official", sourceNote: officialNote("シエンタ", "2026年8月版"),
  });
}

// E-Four（4WD）の行。諸元表の［ ］の値（重量・全高）と、公式サイトの価格・燃費を転記（#69）
const SIENTA_E4: Official[] = [
  ["ハイブリッド Z 7人乗り E-Four", 7, "ハイブリッド", 91, 1430, 24.6, 339.79],
  ["ハイブリッド Z 5人乗り E-Four", 5, "ハイブリッド", 91, 1410, 24.8, 335.72],
  ["ハイブリッド G 7人乗り E-Four", 7, "ハイブリッド", 91, 1420, 24.9, 308.88],
  ["ハイブリッド G 5人乗り E-Four", 5, "ハイブリッド", 91, 1400, 24.8, 304.81],
  ["ハイブリッド X 7人乗り E-Four", 7, "ハイブリッド", 91, 1410, 24.9, 275.88],
  ["ハイブリッド X 5人乗り E-Four", 5, "ハイブリッド", 91, 1390, 25.2, 271.92],
];
for (const [name, seats, fuel, power, weight, kmpl, newPrice] of SIENTA_E4) {
  addGrade("トヨタ", "シエンタ", "ミニバン", "10系", "2022-08", name, {
    length: 4260, width: 1695, height: 1715, seats, cargo: null, drive: "4WD", accel: null, kmpl, newPrice,
    fuel, power, evRange: null, battery: null, torque: engineTorque("シエンタ", power), weight, wheelbase: 2750, clearance: 140, source: "official", priceSource: "official", sourceNote: officialNote("シエンタ", "2026年8月版"),
  });
}

// 他のトヨタ車の公式の行（2WDに加え、E-Four・4WDの一部）。諸元表PDFの値と、公式サイトの税込価格を転記。
// 荷室容量・0-100km/h加速は諸元表に無いためnull。発売年月は世代の発売時期（諸元表の記載ではない）。
// [グレード名, 定員, 燃料, 最高出力ps, 車両重量kg, WLTC燃費km/L, メーカー希望小売価格(税込・万円), 全長mm, (グレードごとに違う全幅・全高・最低地上高)]
type OfficialCar = { maker: string; model: string; body: Body; gen: string; release: string; width: number; height: number; wheelbase: number; clearance: number; drive: Grade["drive"]; specVersion: string; rows: [string, number, Fuel, number, number, number, number, number, Partial<{ width: number; height: number; clearance: number; drive: Grade["drive"]; evRange: number; battery: number }>?][] };
const OTHER_TOYOTA: OfficialCar[] = [
  { maker: "トヨタ", model: "アクア", body: "ハッチバック", gen: "10系", release: "2021-07", width: 1695, height: 1485, wheelbase: 2600, clearance: 140, drive: "FF", specVersion: "2026年7月版", rows: [
    ["Z（2WD）", 5, "ハイブリッド", 91, 1150, 33.6, 285.8, 4080],
    ["G（2WD）", 5, "ハイブリッド", 91, 1130, 33.6, 268.7, 4080],
    ["X（2WD）", 5, "ハイブリッド", 91, 1120, 34.3, 249.7, 4080],
    ["U（2WD）", 5, "ハイブリッド", 91, 1130, 33.6, 244.3, 4080],
    ["GR SPORT（2WD）", 5, "ハイブリッド", 91, 1160, 30.7, 323.8, 4100],
    ["Z（E-Four）", 5, "ハイブリッド", 91, 1240, 30.0, 307.23, 4080, { height: 1505, clearance: 155, drive: "4WD" }],
    ["G（E-Four）", 5, "ハイブリッド", 91, 1220, 30.0, 290.18, 4080, { height: 1505, clearance: 155, drive: "4WD" }],
    ["X（E-Four）", 5, "ハイブリッド", 91, 1220, 30.0, 271.15, 4080, { height: 1505, clearance: 155, drive: "4WD" }],
    ["U（E-Four）", 5, "ハイブリッド", 91, 1220, 30.0, 265.76, 4080, { height: 1505, clearance: 155, drive: "4WD" }],
  ] },
  { maker: "トヨタ", model: "ヴォクシー", body: "ミニバン", gen: "90系", release: "2022-01", width: 1730, height: 1895, wheelbase: 2850, clearance: 140, drive: "FF", specVersion: "2026年9月版", rows: [
    ["S-Z 2WD（7人乗り）", 7, "ハイブリッド", 98, 1680, 23.4, 412.7, 4695],
    ["S-G 2WD（7人乗り）", 7, "ハイブリッド", 98, 1650, 23.6, 375.1, 4695],
    ["S-G 2WD（8人乗り）", 8, "ハイブリッド", 98, 1650, 23.6, 375.1, 4695],
    ["S-Z E-Four（7人乗り）", 7, "ハイブリッド", 98, 1720, 21.8, 438.02, 4695, { height: 1925, clearance: 125, drive: "4WD" }],
    ["S-G E-Four（7人乗り）", 7, "ハイブリッド", 98, 1700, 21.9, 400.4, 4695, { height: 1925, clearance: 125, drive: "4WD" }],
  ] },
  { maker: "トヨタ", model: "GR86", body: "スポーツ", gen: "ZN8", release: "2021-10", width: 1775, height: 1310, wheelbase: 2575, clearance: 130, drive: "FR", specVersion: "2026年8月版", rows: [
    ["RZ 6速AT", 4, "ガソリン", 235, 1300, 11.7, 361.6, 4265],
    ["RZ 6速MT", 4, "ガソリン", 235, 1280, 11.9, 351.8, 4265],
    ["SZ 6速AT", 4, "ガソリン", 235, 1290, 11.8, 329.3, 4265],
    ["SZ 6速MT", 4, "ガソリン", 235, 1270, 12.0, 319.5, 4265],
    ["RC 6速MT", 4, "ガソリン", 235, 1270, 12.0, 293.6, 4265],
  ] },
  { maker: "トヨタ", model: "ハリアー", body: "SUV", gen: "80系", release: "2020-06", width: 1855, height: 1660, wheelbase: 2690, clearance: 190, drive: "FF", specVersion: "2026年8月版", rows: [
    ["Z“Leather Package”（2WD）", 5, "ハイブリッド", 178, 1690, 22.4, 518.7, 4740],
    ["Z（2WD）", 5, "ハイブリッド", 178, 1680, 22.4, 486.6, 4740],
    ["G（2WD）", 5, "ハイブリッド", 178, 1650, 22.7, 439.7, 4740],
    ["Z“Leather Package”（E-Four）", 5, "ハイブリッド", 178, 1750, 21.7, 540.65, 4740, { drive: "4WD" }],
    ["Z（E-Four）", 5, "ハイブリッド", 178, 1740, 21.7, 508.64, 4740, { drive: "4WD" }],
    ["G（E-Four）", 5, "ハイブリッド", 178, 1720, 22.0, 461.67, 4740, { drive: "4WD" }],
  ] },
  { maker: "トヨタ", model: "カローラツーリング", body: "ワゴン", gen: "210系", release: "2019-09", width: 1745, height: 1460, wheelbase: 2640, clearance: 130, drive: "FF", specVersion: "2026年5月版", rows: [
    ["W×B（2WD）", 5, "ハイブリッド", 98, 1390, 26.7, 317.9, 4495],
    ["G（2WD）", 5, "ハイブリッド", 98, 1370, 28.8, 281.3, 4495],
    ["X（2WD）", 5, "ハイブリッド", 98, 1350, 28.4, 244.8, 4495],
    ["W×B（E-Four）", 5, "ハイブリッド", 98, 1440, 24.9, 339.35, 4495, { drive: "4WD" }],
    ["G（E-Four）", 5, "ハイブリッド", 98, 1420, 27.5, 302.72, 4495, { drive: "4WD" }],
    ["X（E-Four）", 5, "ハイブリッド", 98, 1400, 26.7, 266.2, 4495, { drive: "4WD" }],
  ] },
  { maker: "トヨタ", model: "RAV4", body: "SUV", gen: "50系", release: "2019-04", width: 1855, height: 1680, wheelbase: 2690, clearance: 190, drive: "4WD", specVersion: "2026年11月版", rows: [
    ["Z（ハイブリッド車・E-Four）", 5, "ハイブリッド", 186, 1720, 22.5, 495.0, 4600],
    ["Adventure（ハイブリッド車・E-Four）", 5, "ハイブリッド", 186, 1710, 22.9, 455.0, 4620, { width: 1880 }],
    ["Z（プラグインハイブリッド車・E-Four）", 5, "ハイブリッド", 186, 1980, 22.2, 605.0, 4600, { height: 1685, clearance: 195, evRange: 151, battery: 22.68 }],
    ["GR SPORT（プラグインハイブリッド車・E-Four）", 5, "ハイブリッド", 186, 1990, 21.5, 635.0, 4645, { width: 1880, height: 1685, clearance: 195, evRange: 145, battery: 22.68 }],
  ] },
  { maker: "トヨタ", model: "ヤリスクロス", body: "SUV", gen: "10系", release: "2020-08", width: 1765, height: 1590, wheelbase: 2560, clearance: 170, drive: "FF", specVersion: "2026年8月版", rows: [
    ["Z“Adventure”（ハイブリッド車・2WD）", 5, "ハイブリッド", 91, 1200, 27.8, 310.8, 4200],
    ["Z（ハイブリッド車・2WD）", 5, "ハイブリッド", 91, 1200, 27.8, 299.2, 4180],
    ["G（ハイブリッド車・2WD）", 5, "ハイブリッド", 91, 1170, 30.2, 271.3, 4180],
    ["X（ハイブリッド車・2WD）", 5, "ハイブリッド", 91, 1160, 30.8, 251.0, 4180],
    ["U（ハイブリッド車・2WD）", 5, "ハイブリッド", 91, 1160, 30.2, 255.0, 4180],
    ["GR SPORT（ハイブリッド車・2WD）", 5, "ハイブリッド", 91, 1180, 26.8, 316.9, 4185, { height: 1580, clearance: 160 }],
    ["Z“Adventure”（ガソリン車・2WD）", 5, "ガソリン", 120, 1150, 17.9, 273.7, 4200],
    ["Z（ガソリン車・2WD）", 5, "ガソリン", 120, 1150, 17.9, 262.1, 4180],
    ["G（ガソリン車・2WD）", 5, "ガソリン", 120, 1120, 18.8, 234.2, 4180],
    ["X（ガソリン車・2WD）", 5, "ガソリン", 120, 1110, 18.9, 212.6, 4180],
    ["GR SPORT（ガソリン車・2WD）", 5, "ガソリン", 120, 1130, 17.6, 279.0, 4185, { height: 1580, clearance: 160 }],
  ] },
  { maker: "トヨタ", model: "プリウス", body: "ハッチバック", gen: "60系", release: "2023-01", width: 1780, height: 1430, wheelbase: 2750, clearance: 150, drive: "FF", specVersion: "2026年10月版", rows: [
    ["Z（プラグインハイブリッド車・2WD）", 5, "ハイブリッド", 154, 1570, 25.9, 464.53, 4600, { battery: 13.59 }],
    ["G（プラグインハイブリッド車・2WD）", 5, "ハイブリッド", 154, 1560, 25.9, 388.41, 4600, { battery: 13.59 }],
    ["Z（ハイブリッド車・2WD）", 5, "ハイブリッド", 155, 1420, 28.4, 399.85, 4600],
    ["G（ハイブリッド車・2WD）", 5, "ハイブリッド", 155, 1400, 28.4, 332.42, 4600],
    ["U（ハイブリッド車・2WD）", 5, "ハイブリッド", 98, 1360, 32.6, 301.62, 4600, { height: 1420, clearance: 145 }],
    ["X（ハイブリッド車・2WD）", 5, "ハイブリッド", 98, 1360, 32.6, 279.62, 4600, { height: 1420, clearance: 145 }],
    ["Z（ハイブリッド車・E-Four）", 5, "ハイブリッド", 155, 1480, 26.8, 425.15, 4600, { drive: "4WD" }],
    ["G（ハイブリッド車・E-Four）", 5, "ハイブリッド", 155, 1460, 26.8, 357.72, 4600, { drive: "4WD" }],
    ["U（ハイブリッド車・E-Four）", 5, "ハイブリッド", 98, 1420, 30.7, 326.92, 4600, { height: 1420, clearance: 145, drive: "4WD" }],
    ["X（ハイブリッド車・E-Four）", 5, "ハイブリッド", 98, 1420, 30.7, 304.92, 4600, { height: 1420, clearance: 145, drive: "4WD" }],
  ] },
  { maker: "トヨタ", model: "カローラクロス", body: "SUV", gen: "10系", release: "2021-09", width: 1825, height: 1620, wheelbase: 2640, clearance: 160, drive: "FF", specVersion: "2026年7月版", rows: [
    ["Z（2WD）", 5, "ハイブリッド", 98, 1400, 26.4, 361.35, 4455],
    ["S（2WD）", 5, "ハイブリッド", 98, 1370, 26.4, 298.1, 4455],
    ["Z（E-Four）", 5, "ハイブリッド", 98, 1490, 24.6, 387.2, 4455, { drive: "4WD" }],
    ["S（E-Four）", 5, "ハイブリッド", 98, 1470, 24.6, 323.95, 4455, { drive: "4WD" }],
  ] },
  { maker: "トヨタ", model: "ノア", body: "ミニバン", gen: "90系", release: "2022-01", width: 1730, height: 1895, wheelbase: 2850, clearance: 140, drive: "FF", specVersion: "2026年9月版", rows: [
    ["S-Z 2WD（7人乗り）", 7, "ハイブリッド", 98, 1680, 23.4, 405.68, 4695],
    ["S-G 2WD（7人乗り）", 7, "ハイブリッド", 98, 1640, 23.6, 370.04, 4695],
    ["S-G 2WD（8人乗り）", 8, "ハイブリッド", 98, 1640, 23.6, 370.04, 4695],
    ["S-X 2WD（7人乗り）", 7, "ハイブリッド", 98, 1630, 23.8, 326.15, 4695],
    ["S-X 2WD（8人乗り）", 8, "ハイブリッド", 98, 1630, 23.8, 326.15, 4695],
    ["S-Z E-Four（7人乗り）", 7, "ハイブリッド", 98, 1720, 21.8, 430.98, 4695, { height: 1925, clearance: 125, drive: "4WD" }],
    ["S-G E-Four（7人乗り）", 7, "ハイブリッド", 98, 1690, 21.9, 395.34, 4695, { height: 1925, clearance: 125, drive: "4WD" }],
    ["S-X E-Four（7人乗り）", 7, "ハイブリッド", 98, 1680, 22.1, 351.45, 4695, { height: 1925, clearance: 125, drive: "4WD" }],
  ] },
  { maker: "トヨタ", model: "ルーミー", body: "ミニバン", gen: "M900系", release: "2016-11", width: 1670, height: 1735, wheelbase: 2490, clearance: 130, drive: "FF", specVersion: "2026年10月版", rows: [
    ["カスタムG-T（2WD）", 5, "ガソリン", 98, 1110, 16.8, 231.33, 3705],
    ["カスタムG（2WD）", 5, "ガソリン", 69, 1090, 18.4, 217.03, 3705],
    ["G-T（2WD）", 5, "ガソリン", 98, 1110, 16.8, 211.75, 3700],
    ["G（2WD）", 5, "ガソリン", 69, 1080, 18.4, 198.99, 3700],
    ["カスタムG（4WD）", 5, "ガソリン", 69, 1140, 16.8, 234.63, 3705, { drive: "4WD" }],
    ["G（4WD）", 5, "ガソリン", 69, 1140, 16.8, 216.59, 3700, { drive: "4WD" }],
    ["X（4WD）", 5, "ガソリン", 69, 1140, 16.8, 200.64, 3700, { drive: "4WD" }],
  ] },
  { maker: "トヨタ", model: "ライズ", body: "SUV", gen: "A200系", release: "2019-11", width: 1695, height: 1620, wheelbase: 2525, clearance: 185, drive: "FF", specVersion: "2026年12月版", rows: [
    ["Z（ハイブリッド車・2WD）", 5, "ハイブリッド", 82, 1070, 28.7, 256.08, 3995],
    ["G（ハイブリッド車・2WD）", 5, "ハイブリッド", 82, 1060, 28.7, 239.91, 3995],
    ["Z（ガソリン車・2WD）", 5, "ガソリン", 87, 980, 21.8, 223.19, 3995],
    ["G（ガソリン車・2WD）", 5, "ガソリン", 87, 970, 21.8, 205.37, 3995],
    ["X（ガソリン車・2WD）", 5, "ガソリン", 87, 970, 21.8, 189.75, 3995],
    ["Z（ガソリン車・4WD）", 5, "ガソリン", 98, 1050, 17.5, 249.15, 3995, { drive: "4WD" }],
    ["G（ガソリン車・4WD）", 5, "ガソリン", 98, 1040, 17.5, 231.33, 3995, { drive: "4WD" }],
    ["X（ガソリン車・4WD）", 5, "ガソリン", 98, 1040, 17.5, 215.71, 3995, { drive: "4WD" }],
  ] },
  { maker: "トヨタ", model: "アルファード", body: "ミニバン", gen: "40系", release: "2023-06", width: 1850, height: 1935, wheelbase: 3000, clearance: 150, drive: "FF", specVersion: "2026年11月版", rows: [
    ["Executive Lounge（ハイブリッド車・2WD・7人乗り）", 7, "ハイブリッド", 190, 2230, 17.5, 864.93, 4995],
    ["Executive Lounge（ハイブリッド車・E-Four・7人乗り）", 7, "ハイブリッド", 190, 2290, 16.8, 886.93, 4995, { drive: "4WD" }],
    ["Z（ハイブリッド車・2WD・7人乗り）", 7, "ハイブリッド", 190, 2160, 18.0, 639.98, 4995],
    ["Z（ハイブリッド車・E-Four・7人乗り）", 7, "ハイブリッド", 190, 2220, 17.4, 661.98, 4995, { drive: "4WD" }],
    ["G（ハイブリッド車・2WD・8人乗り）", 8, "ハイブリッド", 190, 2150, 18.9, 559.9, 4995],
    ["G（ハイブリッド車・E-Four・8人乗り）", 8, "ハイブリッド", 190, 2210, 17.8, 581.9, 4995, { drive: "4WD" }],
    ["G（ハイブリッド車・2WD・7人乗り）", 7, "ハイブリッド", 190, 2140, 18.8, 559.9, 4995],
    ["G（ハイブリッド車・E-Four・7人乗り）", 7, "ハイブリッド", 190, 2200, 17.8, 581.9, 4995, { drive: "4WD" }],
    ["Z（ガソリン車・2WD・7人乗り）", 7, "ガソリン", 170, 2060, 10.9, 559.9, 4995],
    ["Z（ガソリン車・4WD・7人乗り）", 7, "ガソリン", 170, 2120, 10.4, 579.7, 4995, { drive: "4WD" }],
    ["Executive Lounge（プラグインハイブリッド車・E-Four・6人乗り）", 6, "ハイブリッド", 177, 2470, 16.7, 1069.97, 4995, { height: 1945, clearance: 155, drive: "4WD" }],
    ["Z（プラグインハイブリッド車・E-Four・6人乗り）", 6, "ハイブリッド", 177, 2440, 16.8, 764.94, 4995, { height: 1945, clearance: 155, drive: "4WD" }],
  ] },
];
for (const c of OTHER_TOYOTA) {
  for (const [name, seats, fuel, power, weight, kmpl, newPrice, length, over] of c.rows) {
    addGrade(c.maker, c.model, c.body, c.gen, c.release, name, {
      length, width: over?.width ?? c.width, height: over?.height ?? c.height, seats, cargo: null, drive: over?.drive ?? c.drive, accel: null, kmpl, newPrice,
      fuel, power, evRange: over?.evRange ?? null, battery: over?.battery ?? null, torque: engineTorque(c.model, power), weight, wheelbase: c.wheelbase, clearance: over?.clearance ?? c.clearance, source: "official", priceSource: "official", sourceNote: officialNote(c.model, c.specVersion),
    });
  }
}

// 画面が読むための、結合済みの平らな表示用データ
export const GRADES: Grade[] = GRADE_RECORDS.map((gr) => {
  const gen = GENERATIONS.find((g) => g.id === gr.generationId)!;
  const model = MODELS.find((m) => m.id === gen.modelId)!;
  const maker = MAKERS.find((m) => m.id === model.makerId)!;
  return { id: gr.id, maker: maker.name, model: model.name, generation: gen.code, grade: gr.name, body: model.body, release: gen.release, ...gr.spec };
});

export const BODIES: Body[] = ["SUV", "ワゴン", "ミニバン", "ハッチバック", "スポーツ"];

export const gradeLabel = (g: Grade) => `${g.maker} ${g.model}(${g.generation}) ${g.grade}`;
