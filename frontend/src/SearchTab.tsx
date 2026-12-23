import { useState } from "react";
import { parseQuery } from "./nl";
import { BODIES, GRADES, type Grade } from "./data";
import { EMPTY_CONDITIONS, PRESETS, applyPreset, reasons, searchGrades, type Conditions, type SortKey, SORT_LABELS, USED_AGES } from "./filter";
import { GradeCard, NumField } from "./ui";

export function SearchTab({ c, setC }: { c: Conditions; setC: (c: Conditions) => void }) {
  const results = searchGrades(GRADES, c);
  const toggleBody = (b: Grade["body"]) =>
    setC({ ...c, bodies: c.bodies.includes(b) ? c.bodies.filter((x) => x !== b) : [...c.bodies, b] });
  const [text, setText] = useState("");
  const [notes, setNotes] = useState<string[] | null>(null);
  const applyText = () => {
    const r = parseQuery(text);
    setNotes(r.notes);
    if (r.notes.length > 0) setC({ ...EMPTY_CONDITIONS, ...r.conditions });
  };
  return (
    <section>
      <div className="inline">
        <input className="form-control"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="ひとことで探す"
          placeholder="例: 家族4人でキャンプ、3〜5年落ち、予算300万"
        />
        <button className="btn btn-outline-secondary btn-sm text-nowrap" disabled={text.trim() === ""} onClick={applyText}>
          条件にする
        </button>
      </div>
      {notes !== null && (
        <p className="small text-body-secondary mb-1">{notes.length > 0 ? `読み取った条件: ${notes.join(" / ")}` : "読み取れる条件がありませんでした。下の用途ボタンや入力欄を使ってください。"}</p>
      )}
      <p className="small text-body-secondary mb-1">用途を選ぶと条件が入ります（重ねて選べます）。</p>
      <div className="chips">
        {PRESETS.map((p) => (
          <button key={p.label} className="btn btn-sm btn-outline-primary rounded-pill" title={p.hint} onClick={() => setC(applyPreset(c, p))}>
            {p.label}
          </button>
        ))}
        <button className="btn btn-sm btn-outline-secondary rounded-pill" onClick={() => setC(EMPTY_CONDITIONS)}>
          条件をクリア
        </button>
      </div>
      <div className="grid">
        <NumField label="乗車定員（以上）" unit="名" value={c.minSeats} onChange={(v) => setC({ ...c, minSeats: v })} />
        <NumField label="荷室容量（以上）" unit="L" value={c.minCargo} onChange={(v) => setC({ ...c, minCargo: v })} />
        <NumField label="全長（以下）" unit="mm" value={c.maxLength} onChange={(v) => setC({ ...c, maxLength: v })} />
        <NumField label="全幅（以下）" unit="mm" value={c.maxWidth} onChange={(v) => setC({ ...c, maxWidth: v })} />
        <NumField label="0-100km/h（以下）" unit="秒" value={c.maxAccel} onChange={(v) => setC({ ...c, maxAccel: v })} />
        <NumField label="新車価格（以下）" unit="万円" value={c.maxNewPrice} onChange={(v) => setC({ ...c, maxNewPrice: v })} />
        <NumField label="中古の予算（以下・概算）" unit="万円" value={c.maxUsedPrice} onChange={(v) => setC({ ...c, maxUsedPrice: v })} />
        <label>
          中古の年数
          <select className="form-select" value={c.usedAge} onChange={(e) => setC({ ...c, usedAge: Number(e.target.value) })}>
            {USED_AGES.map((a) => (
              <option key={a} value={a}>
                {a}年落ち
              </option>
            ))}
          </select>
        </label>
        <NumField label="発売年（以降）" unit="年" value={c.minReleaseYear} onChange={(v) => setC({ ...c, minReleaseYear: v })} />
        <label>
          並び順
          <select className="form-select" value={c.sort} onChange={(e) => setC({ ...c, sort: e.target.value as SortKey })}>
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {SORT_LABELS[k]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="chips">
        {BODIES.map((b) => (
          <label key={b} className={c.bodies.includes(b) ? "chip btn btn-sm btn-primary rounded-pill" : "chip btn btn-sm btn-outline-primary rounded-pill"}>
            <input className="form-check-input m-0" type="checkbox" checked={c.bodies.includes(b)} onChange={() => toggleBody(b)} />
            {b}
          </label>
        ))}
      </div>
      <p className="fw-semibold">{results.length}件が条件に合います（全{GRADES.length}グレード）</p>
      <ul className="list">
        {results.map((g) => (
          <GradeCard key={g.id} g={g} why={reasons(g, c)} />
        ))}
      </ul>
    </section>
  );
}
