@dev-standards/CLAUDE.md

# AutoPalette 固有のルール

- 本プロダクトは検証フェーズ（フェーズ1: 動くものを触って価値を確かめる）にある。技術的なモダナイズ（lint厳格化・カバレッジ閾値等）は、アプリの方向性が固まるまで行わない
- 構成は最小にする。フロントエンドのみ（`frontend/`、React + Vite + TypeScript）、ログイン無し、データはブラウザのlocalStorage、配信はGitHub Pages。ログイン追加・AWS移行は、フェーズ3で見直す
- 車両マスタ（`frontend/src/data.ts`）は概算のサンプル値である。実データではないことをUIに明記し続ける
- 実装したら毎回GitHub Pagesへ反映し、URLを報告する。反映前に見せたい内容はスクリーンショットで示す
- 公開URL: https://uchi-stock.github.io/AutoPalette/
