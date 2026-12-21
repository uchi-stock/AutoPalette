@dev-standards/CLAUDE.md

# AutoPalette 固有のルール

- 本プロダクトは検証フェーズ（フェーズ1: 動くものを触って価値を確かめる）にある。アプリの方向性は固まり、構成は標準へ移行した。技術的なモダナイズ（lint厳格化・カバレッジ閾値等）は、次の段階（モダナイズ）で行い、いまは対象外とする
- 構成はフロントエンドのみ（`frontend/`、React + Vite + TypeScript）、ログイン無し、データはブラウザのlocalStorage、配信はS3 + CloudFront（`infra/`のOSLSで定義）。ログイン・バックエンドAPI・PWAは、採用しない判断をIssue #40に記録済み。再検討の条件は#22を参照する
- 車両マスタ（`frontend/src/data.ts`）の多くは概算のサンプル値である。トヨタの一部の車種は、公式の諸元表・価格から転記した値である。どちらかをUIに出典として明記し続ける
- 実装したら毎回S3 + CloudFrontへ反映し、URLを報告する。旧URL（GitHub Pages）は、新URLへの案内ページである。反映前に見せたい内容はスクリーンショットで示す
- 公開URL: https://d3pvyep7dvx2he.cloudfront.net/
- 旧URL（案内ページのみ）: https://uchi-stock.github.io/AutoPalette/
