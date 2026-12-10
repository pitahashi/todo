# ADR-0002: 画面のTODOを localStorage に保存する

- ステータス: Accepted
- 日付: 2026-12-10

## コンテキスト

TODOはサーバーの `data/todos.json` 1ファイルに保存していた。
このまま公開すると全利用者が同じデータを共有し、他人のTODOを閲覧・編集・削除できてしまう。
ログインなしで利用者ごとにデータを分けたい。

## 決定

画面はAPIを経由せず、ブラウザの localStorage に保存する。

- 保存処理: `src/client/local-todo-store.ts`（一覧・追加・更新・削除。APIと同じ操作）
- 業務ルール: 既存の `src/domain/todo.ts` を共用する
- キー: `todos:v1`（形式変更時はバージョンを上げて移行する）
- HTTP API（`src/server/`, `src/pages/_api/`）は残すが、画面からは使わない

## 影響・トレードオフ

- 端末・ブラウザ間でデータは同期されない。サイトデータ削除で消える
- 既存の `data/todos.json` の内容は localStorage へ移行しない
- 同一ブラウザの複数タブで同時に書き込むと、後に保存した側で上書きされる
- ID生成に `crypto.randomUUID` を使うため、HTTPS または localhost での配信が必要
- API は認証が無く共有データを扱うため、公開時は無効化または削除を検討する
