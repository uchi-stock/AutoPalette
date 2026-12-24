# イシューの自動着手（Claude）

イシューにラベル`ready-for-auto`を付けると、Claudeが着手し、PRを作る。
CIが通れば、PRは自動でマージされる。
仕組みの詳細と導入手順は、dev-standardsの`docs/claude-auto-pickup.md`と`docs/claude-auto-pickup-setup.md`にある。

## このプロダクトでの構成

| ファイル | 役割 |
| --- | --- |
| `.github/workflows/claude-pickup.yml` | ラベル`ready-for-auto`を付けると、着手してPRを作る |
| `.github/workflows/claude.yml` | コメントの先頭の`@claude`に、応答・実装する |
| `.github/workflows/claude-repick.yml` | 上限で待機したイシューを、毎時、拾い直す |

検査は、`frontend/`で動かす。Claudeに許可する検査は、lint・テスト・ビルドの3つである。
マージ後は、`ci.yml`の`post_merge_workflows`で`claude-repick.yml`を起動し、次の待機分へ進む。

## ラベル

| ラベル | 意味 |
| --- | --- |
| `ready-for-auto` | 準備が終わり、自動で着手してよい |
| `auto-running` | 作業中。着手時に自動で付き、終わると外れる |
| `needs-human` | 人の判断が要る。PRが作られなかったときに付く |

## 使い方（スマホのブラウザで足りる）

1. 完了条件を、チェックリストで書いたイシューを開く
2. 種別と重要度のラベルが付いていることを確かめる
3. ラベル`ready-for-auto`を付ける
4. 数秒後に、「自動で着手しました」とコメントが付く。数分後に、PRができる
5. `needs-human`が付いたら、コメントの質問に答えて、ラベルを付け直す

## 向かないイシュー

- 設計の判断が、まだ決まっていない
- workflow・インフラ・認証の変更
- 実機でしか確かめられない
- 費用が掛かる操作を含む

## 守ること

- Claudeは、PRの承認とマージをしない
- 順番がある作業は、本文に`依存: #N`と書く。#Nが開いている間は、拾われない
- 着手の対象は、管理者が投稿し、管理者が自分でラベルを付けたイシューだけである

## 動作確認の記録

2026-12-24に、ラベル`ready-for-auto`で、自動着手の動作を確かめた。
