# AutoPalette 構成

フロントエンドだけの構成である。ログイン・バックエンドAPI・PWAは採用しない。判断の経緯はIssue #40にある。

## 全体

| 要素 | 内容 |
|---|---|
| フロントエンド | `frontend/`。React 19 + Vite + TypeScript + Bootstrap 5.3 |
| データの保存 | ブラウザのlocalStorage |
| 配信 | S3 + CloudFront。基盤は`infra/`のServerless Framework（OSLS）で定義する |
| CI | `.github/workflows/ci.yml`が、dev-standardsの`reusable-ci.yml`を呼ぶ |
| CD | `.github/workflows/cd.yml`。semantic-releaseでバージョンを決め、基盤と配信を更新する |
| 旧URL | GitHub Pagesに、新URLへの案内ページだけを置く |

## ディレクトリの責務

| パス | 責務 |
|---|---|
| `frontend/src/data.ts` | 車両マスタ。メーカー・車種・世代・グレードの表と、表示用の結合済みデータ |
| `frontend/src/filter.ts` | 条件の型、絞り込み、合致の判定、用途ボタン、中古相場の概算 |
| `frontend/src/nl.ts` | ひとこと入力から条件への変換 |
| `frontend/src/matcher.ts` | 掲載の表記から、グレード候補と確信度を出す |
| `frontend/src/listings.ts` | 登録した車両の型、保存と読み込み、価格履歴、掲載終了 |
| `frontend/src/csv.ts` | CSVの解析と取り込み |
| `frontend/src/compare.ts` | 比較用の計算（同車種の平均との差、1万kmあたり価格） |
| `frontend/src/makerIcons.ts` | メーカーのアイコン画像の対応表と、代用バッジ |
| `frontend/src/helpers.ts` | 画面用の補助関数（表示の整形・候補の確定） |
| `frontend/src/ui.tsx` | 共通の部品（数値入力・メーカーアイコン・グレードのカード） |
| `frontend/src/*Tab.tsx` | 画面。探す・登録・比較・CSV取込 |
| `frontend/src/App.tsx` | タブの切り替えと、登録の保存 |
| `frontend/src/main.tsx` | 起動と、CSSの読み込み |
| `frontend/public/makers/` | メーカーのアイコン画像 |
| `infra/` | S3・CloudFrontの定義 |

## 依存の向き

画面は、計算とデータに依存する。計算とデータは、画面に依存しない。

| 層 | ファイル | 依存してよい先 |
|---|---|---|
| データ | `data.ts`・`listings.ts`・`makerIcons.ts`・`formatBuildTime.ts` | 他のファイルに依存しない（型の参照は除く） |
| 計算 | `filter.ts`・`matcher.ts`・`nl.ts`・`csv.ts`・`compare.ts` | データ層と、計算層の一部 |
| 画面の補助 | `helpers.ts`・`ui.tsx` | データ層・計算層 |
| 画面 | `*Tab.tsx`・`App.tsx` | 全て |

計算層は、ブラウザなしで動く。単体テストは、この層を直接呼ぶ。

## ビルドと配信

- `VITE_BASE`で、配信パスを切り替える。既定は`/AutoPalette/`で、S3 + CloudFrontのルート配信では`/`にする
- バージョンは、リポジトリ直下の`package.json`から埋め込む。更新日時は、ビルド時刻である
- `main`へのマージで、CDが動く。リリース → 基盤の更新 → S3へ同期 → CloudFrontのキャッシュ無効化 → 疎通確認の順である
- ハッシュ付きのファイルは、長期キャッシュにする。それ以外は、使うたびに再確認させる

## テストと品質

- 単体テストは、`vitest` + Testing Libraryである。計算層と、画面の主要な操作を検証する
- CIは、型検査・ESLint（複雑度・sonarjs・a11y）・単体テスト・カバレッジ閾値（80%）・ビルドを実行する
- 車両データの値は、公式の行を除いて概算である。画面に出どころを出す
- ESLintは9系に固定している。アクセシビリティの検査に使う`eslint-plugin-jsx-a11y`が、ESLint 10に未対応のためである
- 固定は、`renovate.json`で、ESLintのメジャー更新を止めて行う。jsx-a11yが対応したら、この規則を外す
