import { formatBuildTime } from "./formatBuildTime";
import { useEffect, useState } from "react";
import { parseQuery } from "./nl";
import { BODIES, GRADES, SOURCE_NOTE, gradeLabel, type Grade } from "./data";
import { priceDiffFromPeers, pricePerTenThousandKm } from "./compare";
import { EMPTY_CONDITIONS, PRESETS, applyPreset, evaluate, reasons, searchGrades, type Conditions, type SortKey, SORT_LABELS, USED_AGES } from "./filter";
import { CSV_HEADERS, CSV_SAMPLE, importListings } from "./csv";
import { badgeColor, badgeInitial, iconUrl } from "./makerIcons";
import { matchGrades } from "./matcher";
import { daysListed, loadListings, normalizeListing, saveListings, setStatus, updatePrice, type Listing } from "./listings";

type Tab = "search" | "register" | "compare" | "import";

const num = (v: string): number | null => (v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));
const gradeById = (id: string): Grade => GRADES.find((g) => g.id === id) ?? GRADES[0];

function NumField(props: { label: string; unit: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      <span className="inline">
        <input className="form-control"
          inputMode="decimal"
          value={props.value ?? ""}
          onChange={(e) => props.onChange(num(e.target.value))}
          aria-label={props.label}
        />
        <small>{props.unit}</small>
      </span>
    </label>
  );
}

function MakerIcon({ name }: { name: string }) {
  const [failed, setFailed] = useState(false);
  const url = iconUrl(name, import.meta.env.BASE_URL);
  if (url && !failed) return <img className="micon" src={url} alt={name} onError={() => setFailed(true)} />;
  return (
    <span className="micon badge" style={{ background: badgeColor(name) }} role="img" aria-label={name}>
      {badgeInitial(name)}
    </span>
  );
}

function GradeCard({ g, why }: { g: Grade; why: string[] }) {
  return (
    <li className="card card-body">
      <strong>
        <MakerIcon name={g.maker} />
        {gradeLabel(g)}
      </strong>
      {why.length > 0 && <div className="small text-success">合致: {why.join(" / ")}</div>}
      <div className="specs">
        {g.body}・{g.drive}・定員{g.seats}名・荷室{g.cargo === null ? "—" : `${g.cargo}L`}
        <br />
        {g.fuel}・{g.power}ps・{g.weight}kg・地上高{g.clearance}mm
        <br />
        {g.length}×{g.width}×{g.height}mm・0-100km/h {g.accel === null ? "—" : `${g.accel}秒`}・{g.kmpl}km/L
        <br />
        新車 {g.newPrice === null ? "—" : g.priceSource === "official" ? `${g.newPrice}万円` : `約${g.newPrice}万円`}・発売 {g.release}
        <br />
        <span className="small text-body-secondary">{g.sourceNote ?? SOURCE_NOTE[g.source]}</span>
      </div>
    </li>
  );
}

function SearchTab({ c, setC }: { c: Conditions; setC: (c: Conditions) => void }) {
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
        <button className="btn btn-outline-secondary btn-sm" disabled={text.trim() === ""} onClick={applyText}>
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

function PriceEditor(props: { listing: Listing; onChange: (l: Listing) => void }) {
  const [v, setV] = useState<number | null>(null);
  const l = props.listing;
  return (
    <div className="specs">
      価格履歴: {l.priceHistory.map((p) => `${p.price}万`).join(" → ") || "なし"}・掲載{daysListed(l, new Date().toISOString())}日
      <div className="inline">
        <input className="form-control" inputMode="decimal" value={v ?? ""} onChange={(e) => setV(num(e.target.value))} aria-label="新しい価格" placeholder="新しい価格(万円)" />
        <button className="btn btn-outline-secondary btn-sm"
          disabled={v === null}
          onClick={() => {
            if (v !== null) props.onChange(updatePrice(l, v, new Date().toISOString()));
            setV(null);
          }}
        >
          価格を更新
        </button>
      </div>
    </div>
  );
}

function RegisterTab(props: { listings: Listing[]; setListings: (l: Listing[]) => void }) {
  const [url, setUrl] = useState("");
  const [gradeId, setGradeId] = useState(GRADES[0].id);
  const [sourceText, setSourceText] = useState("");
  const [chosen, setChosen] = useState<string | null>(null);
  const candidates = matchGrades(sourceText);
  const effectiveId = chosen ?? candidates[0]?.grade.id ?? gradeId;
  const effectiveConfidence = chosen ? (candidates.find((m) => m.grade.id === chosen)?.confidence ?? 1) : (candidates[0]?.confidence ?? 1);
  const [price, setPrice] = useState<number | null>(null);
  const [mileage, setMileage] = useState<number | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [repaired, setRepaired] = useState(false);
  const [warranty, setWarranty] = useState(false);
  const [inspection, setInspection] = useState("");
  const [location, setLocation] = useState("");
  const [listedAt, setListedAt] = useState("");
  const ready = price !== null && mileage !== null && year !== null;
  const add = () => {
    if (!ready) return;
    const item = normalizeListing({ id: String(Date.now()), url: url.trim(), gradeId: effectiveId, sourceText: sourceText.trim(), matchConfidence: effectiveConfidence, price, mileage, year, repaired, warranty, inspection, location: location.trim(), listedAt });
    props.setListings([...props.listings, item]);
    setUrl("");
    setSourceText("");
    setChosen(null);
  };
  return (
    <section>
      <p className="small text-body-secondary mb-1">気になる中古車の情報を入力して登録します（MVPではURLの自動解析はせず手入力です）。</p>
      <label className="field">
        <span>掲載URL（任意）</span>
        <input className="form-control" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" aria-label="掲載URL" />
      </label>
      <label className="field">
        <span>掲載の車名・グレード表記（自動で候補を出します）</span>
        <input className="form-control" value={sourceText} onChange={(e) => { setSourceText(e.target.value); setChosen(null); }} placeholder="例: トヨタ ハリアー Z（2WD）" aria-label="掲載の表記" />
      </label>
      {candidates.length > 0 && (
        <ul className="list">
          {candidates.map((m) => (
            <li key={m.grade.id}>
              <label className="card card-body flex-row align-items-center gap-2 pick">
                <input className="form-check-input m-0" type="radio" name="cand" checked={effectiveId === m.grade.id} onChange={() => setChosen(m.grade.id)} />
                <span>
                  {gradeLabel(m.grade)}（確信度{Math.round(m.confidence * 100)}%）
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
      {sourceText.trim() !== "" && candidates.length === 0 && <p className="small text-body-secondary mb-1">候補が見つかりません。下のリストから選んでください。</p>}
      <label className="field">
        <span>グレード（候補がない場合はここから選ぶ）</span>
        <select className="form-select" value={effectiveId} onChange={(e) => { setGradeId(e.target.value); setChosen(e.target.value); }} aria-label="グレード">
          {GRADES.map((g) => (
            <option key={g.id} value={g.id}>
              {gradeLabel(g)}
            </option>
          ))}
        </select>
      </label>
      <div className="grid">
        <NumField label="支払総額" unit="万円" value={price} onChange={setPrice} />
        <NumField label="走行距離" unit="km" value={mileage} onChange={setMileage} />
        <NumField label="初度登録年" unit="年" value={year} onChange={setYear} />
      </div>
      <div className="grid">
        <label className="field">
          <span>車検有効期限</span>
          <input className="form-control" type="month" value={inspection} onChange={(e) => setInspection(e.target.value)} aria-label="車検有効期限" />
        </label>
        <label className="field">
          <span>掲載日</span>
          <input className="form-control" type="date" value={listedAt} onChange={(e) => setListedAt(e.target.value)} aria-label="掲載日" />
        </label>
      </div>
      <label className="field">
        <span>販売店所在地</span>
        <input className="form-control" value={location} onChange={(e) => setLocation(e.target.value)} aria-label="販売店所在地" />
      </label>
      <div className="chips">
        <label className={repaired ? "chip btn btn-sm btn-primary rounded-pill" : "chip btn btn-sm btn-outline-primary rounded-pill"}>
          <input className="form-check-input m-0" type="checkbox" checked={repaired} onChange={(e) => setRepaired(e.target.checked)} />
          修復歴あり
        </label>
        <label className={warranty ? "chip btn btn-sm btn-primary rounded-pill" : "chip btn btn-sm btn-outline-primary rounded-pill"}>
          <input className="form-check-input m-0" type="checkbox" checked={warranty} onChange={(e) => setWarranty(e.target.checked)} />
          保証あり
        </label>
      </div>
      <button className="btn btn-primary" disabled={!ready} onClick={add}>
        登録する
      </button>
      <h2 className="h6 mt-4">登録済み（{props.listings.length}台）</h2>
      <ul className="list">
        {props.listings.map((l) => (
          <li key={l.id} className="card card-body">
            <strong>
              <MakerIcon name={gradeById(l.gradeId).maker} />
              {gradeLabel(gradeById(l.gradeId))}
            </strong>
            <div className="specs">
              {l.year}年式・{l.mileage.toLocaleString()}km・{l.price}万円・{l.status}
              {l.sourceText && (
                <>
                  <br />
                  元の表記「{l.sourceText}」・紐付け確信度{Math.round(l.matchConfidence * 100)}%
                </>
              )}
              <br />
              {l.repaired ? "修復歴あり" : "修復歴なし"}・{l.warranty ? "保証あり" : "保証なし"}
              {l.inspection && `・車検${l.inspection}`}
              {l.location && `・${l.location}`}
              {l.url && (
                <>
                  <br />
                  <a href={l.url} target="_blank" rel="noreferrer">
                    掲載ページ
                  </a>
                </>
              )}
            </div>
            <PriceEditor
              listing={l}
              onChange={(next) => props.setListings(props.listings.map((x) => (x.id === l.id ? next : x)))}
            />
            <button className="btn btn-outline-secondary btn-sm"
              onClick={() =>
                props.setListings(
                  props.listings.map((x) => (x.id === l.id ? setStatus(x, l.status === "掲載中" ? "掲載終了" : "掲載中", new Date().toISOString()) : x)),
                )
              }
            >
              {l.status === "掲載中" ? "掲載終了にする" : "掲載中に戻す"}
            </button>{" "}
            <button className="btn btn-outline-secondary btn-sm" onClick={() => props.setListings(props.listings.filter((x) => x.id !== l.id))}>削除</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ImportTab(props: { listings: Listing[]; setListings: (l: Listing[]) => void }) {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: number; errors: string[] } | null>(null);
  const run = () => {
    const r = importListings(text);
    if (r.listings.length > 0) props.setListings([...props.listings, ...r.listings]);
    setMsg({ ok: r.listings.length, errors: r.errors });
    if (r.errors.length === 0) setText("");
  };
  return (
    <section>
      <p className="small text-body-secondary mb-1">販売店の在庫CSVを貼り付けるか、ファイルを選びます。1行目は見出しです。</p>
      <p className="small text-body-secondary mb-1">見出し: {CSV_HEADERS.join("、")}（表記・価格・走行距離・年式は必須）</p>
      <input className="form-control" type="file" accept=".csv,text/csv" aria-label="CSVファイル" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); }} />
      <textarea className="form-control my-2" value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder={CSV_SAMPLE} aria-label="CSV" />
      <button className="btn btn-primary" disabled={text.trim() === ""} onClick={run}>
        取り込む
      </button>{" "}
      <button className="btn btn-outline-secondary btn-sm" onClick={() => setText(CSV_SAMPLE)}>サンプルを入れる</button>
      {msg && (
        <div className="small text-body-secondary mb-1">
          <p>{msg.ok}件を取り込みました。</p>
          {msg.errors.map((e) => (
            <p key={e} className="small text-danger mb-1">{e}</p>
          ))}
        </div>
      )}
    </section>
  );
}

function CompareTab({ listings, conditions }: { listings: Listing[]; conditions: Conditions }) {
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = listings.filter((l) => picked.includes(l.id));
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const rows: [string, (l: Listing, g: Grade) => string][] = [
    ["希望条件との合致", (_, g) => {
      const checks = evaluate(g, conditions);
      if (checks.length === 0) return "条件未設定";
      const known = checks.filter((c) => !c.unknown);
      const ng = known.filter((c) => !c.ok).map((c) => c.label);
      const unk = checks.filter((c) => c.unknown).map((c) => c.label);
      return `${known.length - ng.length}/${known.length}${ng.length > 0 ? `（不足: ${ng.join("、")}）` : ""}${unk.length > 0 ? `（不明: ${unk.join("、")}）` : ""}`;
    }],
    ["同車種の登録平均との差", (l) => {
      const d = priceDiffFromPeers(l, listings);
      return d === null ? "比較相手なし" : `${d > 0 ? "+" : ""}${d}万円`;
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
    ["荷室", (_, g) => g.cargo === null ? "—" : `${g.cargo}L`],
    ["全長×全幅", (_, g) => `${g.length}×${g.width}`],
    ["0-100km/h", (_, g) => (g.accel === null ? "—" : `${g.accel}秒`)],
    ["燃費(WLTC)", (_, g) => `${g.kmpl}km/L`],
    ["駆動", (_, g) => g.drive],
    ["燃料", (_, g) => g.fuel],
    ["最高出力", (_, g) => `${g.power}ps`],
    ["車両重量", (_, g) => `${g.weight}kg`],
    ["ホイールベース", (_, g) => `${g.wheelbase}mm`],
    ["最低地上高", (_, g) => `${g.clearance}mm`],
    ["新車価格", (_, g) => (g.newPrice === null ? "—" : `約${g.newPrice}万円`)],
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
              {rows.map(([name, f]) => (
                <tr key={name}>
                  <th>{name}</th>
                  {chosen.map((l) => (
                    <td key={l.id}>{f(l, gradeById(l.gradeId))}</td>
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

export function App() {
  const [tab, setTab] = useState<Tab>("search");
  const [conditions, setConditions] = useState<Conditions>(EMPTY_CONDITIONS);
  const [listings, setListings] = useState<Listing[]>(loadListings);
  useEffect(() => saveListings(listings), [listings]);
  const tabs: [Tab, string][] = [
    ["search", "探す"],
    ["register", "登録"],
    ["compare", "比較"],
    ["import", "CSV取込"],
  ];
  return (
    <main>
      <h1 className="h4 my-1">AutoPalette</h1>
      <p className="small text-body-secondary mb-1">車両データは、概算のサンプル値と、メーカー公式の諸元表から転記した値が混在します（出どころは各カードに表示）。「—」は諸元表に無い項目です。動作確認用のMVPです。</p>
      <nav className="d-flex flex-wrap gap-1 my-2">
        {tabs.map(([k, label]) => (
          <button key={k} className={tab === k ? "btn btn-primary flex-fill" : "btn btn-outline-secondary flex-fill"} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </nav>
      {tab === "search" && <SearchTab c={conditions} setC={setConditions} />}
      {tab === "register" && <RegisterTab listings={listings} setListings={setListings} />}
      {tab === "compare" && <CompareTab listings={listings} conditions={conditions} />}
      {tab === "import" && <ImportTab listings={listings} setListings={setListings} />}
      <footer className="small text-body-secondary text-center my-4">
        v{__APP_VERSION__} / 更新日時: {formatBuildTime(__APP_BUILD_TIME__)}
      </footer>
    </main>
  );
}
