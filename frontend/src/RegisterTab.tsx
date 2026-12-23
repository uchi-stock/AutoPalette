import { useState } from "react";
import { GRADES, gradeLabel } from "./data";
import { matchGrades } from "./matcher";
import { daysListed, newListingId, normalizeListing, setStatus, updatePrice, type Listing } from "./listings";
import { gradeById, num, resolveMatch } from "./helpers";
import { MakerIcon, NumField } from "./ui";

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


function ListingRow({ l, listings, setListings }: { l: Listing; listings: Listing[]; setListings: (l: Listing[]) => void }) {
  const replace = (next: Listing) => setListings(listings.map((x) => (x.id === l.id ? next : x)));
  const toggleStatus = () => {
    const nextStatus = l.status === "掲載中" ? "掲載終了" : "掲載中";
    replace(setStatus(l, nextStatus, new Date().toISOString()));
  };
  return (
    <li className="card card-body">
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
      <PriceEditor listing={l} onChange={replace} />
      <button className="btn btn-outline-secondary btn-sm" onClick={toggleStatus}>
        {l.status === "掲載中" ? "掲載終了にする" : "掲載中に戻す"}
      </button>{" "}
      <button className="btn btn-outline-secondary btn-sm" onClick={() => setListings(listings.filter((x) => x.id !== l.id))}>
        削除
      </button>
    </li>
  );
}

export function RegisterTab(props: { listings: Listing[]; setListings: (l: Listing[]) => void }) {
  const [url, setUrl] = useState("");
  const [gradeId, setGradeId] = useState(GRADES[0].id);
  const [sourceText, setSourceText] = useState("");
  const [chosen, setChosen] = useState<string | null>(null);
  const candidates = matchGrades(sourceText);
  const { id: effectiveId, confidence: effectiveConfidence } = resolveMatch(candidates, chosen, gradeId);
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
    const item = normalizeListing({ id: newListingId(), url: url.trim(), gradeId: effectiveId, sourceText: sourceText.trim(), matchConfidence: effectiveConfidence, price, mileage, year, repaired, warranty, inspection, location: location.trim(), listedAt });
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
          <ListingRow key={l.id} l={l} listings={props.listings} setListings={props.setListings} />
        ))}
      </ul>
    </section>
  );
}
