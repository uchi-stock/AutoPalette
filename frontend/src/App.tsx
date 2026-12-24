import { useEffect, useState } from "react";
import { formatBuildTime } from "./formatBuildTime";
import { EMPTY_CONDITIONS, type Conditions } from "./filter";
import { loadListings, saveListings, type Listing } from "./listings";
import { SearchTab } from "./SearchTab";
import { RegisterTab } from "./RegisterTab";
import { CompareTab } from "./CompareTab";
import { ImportTab } from "./ImportTab";

type Tab = "search" | "register" | "compare" | "import";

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
        <div>
          {/* 既定の青は、背景の上でコントラスト比4.5:1に届かないため、周りの文字色に合わせる */}
          <a className="text-reset" href="https://bamiyanapp.github.io/dev-standards/" target="_blank" rel="noopener noreferrer">他のアプリもどうぞ</a>
        </div>
      </footer>
    </main>
  );
}
