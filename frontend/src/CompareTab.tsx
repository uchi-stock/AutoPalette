import { useState } from "react";
import { type Grade, gradeLabel } from "./data";
import { priceDiffFromPeers, pricePerTenThousandKm } from "./compare";
import { evaluate, type Conditions } from "./filter";
import type { Listing } from "./listings";
import { diffText, fieldSource, gradeById, matchSummary, type SourceField } from "./helpers";
import { MakerIcon } from "./ui";

const SOURCE_LABEL = { official: "公式", sample: "概算" };

// 値の横に小さく添える出どころ。資料に無い項目（none）には何も出さない。公式の新車価格は、取得日をtitleに持つ
function SourceMark({ g, field }: { g: Grade; field: SourceField }) {
  const { kind, note } = fieldSource(g, field);
  if (kind === "none") return null;
  const title = field === "newPrice" && kind === "official" ? note : undefined;
  return <>{" "}<small className="text-body-secondary" title={title}>{SOURCE_LABEL[kind]}</small></>;
}

export function CompareTab({ listings, conditions }: { listings: Listing[]; conditions: Conditions }) {
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = listings.filter((l) => picked.includes(l.id));
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  // 3つ目は、出どころを添える項目
  const rows: [string, (l: Listing, g: Grade) => string, SourceField?][] = [
    ["希望条件との合致", (_, g) => {
      const checks = evaluate(g, conditions);
      if (checks.length === 0) return "条件未設定";
      return matchSummary(checks);
    }],
    ["同車種の登録平均との差", (l) => {
      const d = priceDiffFromPeers(l, listings);
      return diffText(d);
    }],
    ["1万kmあたり価格", (l) => {
      const v = pricePerTenThousandKm(l);
      return v === null ? "-" : `${v}万円`;
    }],
    ["支払総額", (l) => `${l.price}万円`],
    ["年式", (l) => `${l.year}年`],
    ["走行距離", (l) => `${l.mileage.toLocaleString()}km`],
    ["修復歴", (l) => (l.repaired ? "あり" : "なし")],
    ["車検", (l) => l.inspection || "未入力"],
    ["保証", (l) => (l.warranty ? "あり" : "なし")],
    ["販売店所在地", (l) => l.location || "未入力"],
    ["状態", (l) => l.status],
    ["ボディ", (_, g) => g.body],
    ["定員", (_, g) => `${g.seats}名`],
    ["荷室", (_, g) => g.cargo === null ? "—" : `${g.cargo}L`, "cargo"],
    ["全長×全幅", (_, g) => `${g.length}×${g.width}`],
    ["0-100km/h", (_, g) => (g.accel === null ? "—" : `${g.accel}秒`), "accel"],
    ["燃費(WLTC)", (_, g) => `${g.kmpl}km/L`, "kmpl"],
    ["駆動", (_, g) => g.drive],
    ["燃料", (_, g) => g.fuel],
    ["最高出力", (_, g) => `${g.power}ps`, "power"],
    ["駆動用電池（総電力量）", (_, g) => (g.battery === null ? "—" : `${g.battery}kWh`), "battery"],
    ["EV航続距離（WLTC）", (_, g) => (g.evRange === null ? "—" : `${g.evRange}km`), "evRange"],
    ["最大トルク（エンジン）", (_, g) => (g.torque === null ? "—" : `${g.torque}N・m`), "torque"],
    ["車両重量", (_, g) => `${g.weight}kg`, "weight"],
    ["ホイールベース", (_, g) => `${g.wheelbase}mm`],
    ["最低地上高", (_, g) => `${g.clearance}mm`],
    ["新車価格", (_, g) => (g.newPrice === null ? "—" : `約${g.newPrice}万円`), "newPrice"],
    ["発売日", (_, g) => g.release],
  ];
  if (listings.length === 0) return <p className="small text-body-secondary mb-1">先に「登録」タブで中古車を登録してください。</p>;
  return (
    <section>
      <p className="small text-body-secondary mb-1">比較したい車両を選んでください（複数可）。「探す」で入れた条件との合致も表示します。</p>
      <ul className="list">
        {listings.map((l) => (
          <li key={l.id}>
            <label className="card card-body flex-row align-items-center gap-2 pick">
              <input className="form-check-input m-0" type="checkbox" checked={picked.includes(l.id)} onChange={() => toggle(l.id)} />
              <span>
                {gradeLabel(gradeById(l.gradeId))}（{l.price}万円）
              </span>
            </label>
          </li>
        ))}
      </ul>
      {chosen.length >= 2 && (
        <div className="scroll">
          <table className="table table-sm table-bordered align-middle mb-0">
            <thead>
              <tr>
                <th></th>
                {chosen.map((l) => (
                  <th key={l.id}>
                    <MakerIcon name={gradeById(l.gradeId).maker} />
                    {gradeById(l.gradeId).model}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([name, f, field]) => (
                <tr key={name}>
                  <th>{name}</th>
                  {chosen.map((l) => (
                    <td key={l.id}>
                      {f(l, gradeById(l.gradeId))}
                      {field && <SourceMark g={gradeById(l.gradeId)} field={field} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
