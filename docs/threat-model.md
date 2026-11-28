# 定期券メーターの脅威モデリング図

最終レビューは **2026-11-28、U-04 / B-04-04（History 画面の一覧表示）**。ローカル開発時の構成を示す。

```mermaid
---
config:
  themeVariables:
    fontSize: "20px"
  flowchart:
    nodeSpacing: 30
    rankSpacing: 45
---
flowchart TD
    User["利用者"]

    subgraph Client["クライアント"]
        Browser["ブラウザー（React）<br/>Dashboard・History・Settings"]
    end

    subgraph Server["サーバー側の信頼境界"]
        Proxy["Vite 開発サーバー<br/>API プロキシ"]
        API["Spring Boot REST API<br/>HTTP 入力の変換・検証"]
        Service["アプリケーションサービス<br/>業務ルールの検証・固定ユーザーの適用"]
        Store[("メモリ上の定期情報・出社記録")]

        Proxy <-->|API への転送・応答| API
        API -->|日付・ID・定期情報| Service
        Service <-->|ユーザー条件付きのデータ操作| Store
        Service -->|処理結果| API
    end

    User -->|閲覧・入力・記録操作| Browser
    Browser <-->|"HTTP 入力［T1・T2］と応答［T3］"| Proxy
    Browser -.->|"直接アクセス可能な場合［T1］"| API
    Store -.-> SQL["U-06 で SQL 採用時に再評価［T4］"]
```

実線は現在のデータ経路を示す。破線は公開範囲を評価する際の別経路と、将来の確認点を示す。利用者に説明するときは、まず出社日・運賃・定期情報がどこに保存されるかをたどり、次にブラウザーから届く入力をサーバー側でどのように扱うかを説明する。

| ID | 脅威 | 現状と確認方法 |
| --- | --- | --- |
| T1 | 閲覧・更新・削除の権限がない人によるアクセス | ローカルでの単一利用を想定し、API は固定ユーザー ID を使う。所有者条件は別ユーザーの記録を対象外にするための制約で、呼び出し元の本人確認は未実装。共有環境への公開前に認証と公開範囲を見直す。履歴一覧・月別集計・削除の所有者条件は `AttendanceHistoryControllerTest` で確認済み。 |
| T2 | 不正な日付・ID・定期情報による誤処理 | サーバー側で日付範囲、正の記録 ID、定期情報の入力条件を検証する。履歴の逆転範囲・不正日付と削除時の不正 ID に対する `400` は `AttendanceHistoryControllerTest` で確認済み。B-04-05 では画面の削除対象と失敗時の表示を確認する。 |
| T3 | API 応答のデータが画面で意図せず実行される | B-04-04 の履歴画面は API の値を React のテキストとして描画する。外部由来の値を HTML として挿入する変更が入る Bolt でこの経路を再評価する。 |
| T4 | SQL インジェクション | 現在はインメモリ保存のため SQL 実行経路がない。U-06 で SQL を採用する場合は保存経路と信頼境界を図に反映し、入力値のパラメータ化とクエリ生成のコードを確認する。 |
