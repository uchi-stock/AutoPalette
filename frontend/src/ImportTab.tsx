import { useState } from "react";
import { CSV_HEADERS, CSV_SAMPLE, importListings } from "./csv";
import type { Listing } from "./listings";

export function ImportTab(props: { listings: Listing[]; setListings: (l: Listing[]) => void }) {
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
