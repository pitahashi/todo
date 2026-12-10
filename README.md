# TODO

Waku (React) で作ったTODOリストアプリ。TODOの追加・一覧・完了切替・タイトル編集・削除ができる。

## 必要環境

- Node.js（Waku / Vite が動作するバージョン）
- npm

## 開発

```sh
npm install
npm run dev        # 開発サーバー (http://localhost:3000)
npm test           # テスト (Vitest)
npm run typecheck  # 型チェック
```

## 本番ビルド・起動

```sh
npm run build
npm start
```

## ディレクトリ構成

| ディレクトリ | 管理するもの |
| --- | --- |
| `src/` | 実際の処理・業務ルール |
| `tests/` | 期待する振る舞い |
| `decisions/` | 設計判断とその理由 (ADR) |
| `api/` | APIの契約 (OpenAPI) |
| `README.md` | 開発・運用の入口 |

`src/` の内訳:

| パス | 役割 |
| --- | --- |
| `src/domain/` | TODOの型と業務ルール（タイトルは前後空白を除去・1〜100文字など） |
| `src/client/` | localStorage への保存（画面が使う保存先） |
| `src/server/` | JSONファイルへの保存、サービス、HTTPハンドラ（画面からは未使用） |
| `src/pages/` | 画面と API ルート (`_api/api/todos*.ts`) |
| `src/components/` | UIコンポーネント |

## API

画面は API を使わず localStorage に保存する（[ADR-0002](decisions/0002-store-todos-in-localstorage.md)）。
API はサーバー上の共有データ（`data/todos.json`）を扱い、認証が無いため公開環境では誰でも読み書きできる点に注意する。

契約は [api/openapi.yaml](api/openapi.yaml) を参照。

| メソッド | パス | 内容 |
| --- | --- | --- |
| GET | `/api/todos` | 一覧 |
| POST | `/api/todos` | 追加 |
| PATCH | `/api/todos/{id}` | タイトル編集・完了切替 |
| DELETE | `/api/todos/{id}` | 削除 |

APIを変更するときは `api/openapi.yaml` と `tests/api/` を同時に更新する。

## データの保存先・運用

### 画面（localStorage）

- 保存先: ブラウザの localStorage（キー `todos:v1`）。利用者・ブラウザごとに別データになる
- 端末・ブラウザ間では同期されない。ブラウザのサイトデータを消すとTODOも消える
- 同じブラウザの別タブで変更すると自動で再読込する
- リセット: 開発者ツールで localStorage のキー `todos:v1` を削除する

### API（サーバーのJSONファイル）

- 既定の保存先: `data/todos.json`（Git管理外）
- 環境変数 `TODO_DATA_FILE` で保存先を変更できる
- バックアップ: `data/todos.json` をコピーする
- リセット: サーバーを停止して `data/todos.json` を削除する
- 書き込みは単一プロセス前提。複数プロセスで同じファイルを共有しないこと

## 設計判断

- [ADR-0001: Waku (React) を採用する](decisions/0001-use-waku-react.md)
- [ADR-0002: 画面のTODOを localStorage に保存する](decisions/0002-store-todos-in-localstorage.md)

新しい設計判断は `decisions/NNNN-タイトル.md` として追加する。
