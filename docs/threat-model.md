# 定期券メーターの脅威モデリング図

最終レビューは **2026-12-30、U-05 / B-05-02（共存条件）**。調査のみで製品の経路は変わらないため、併設先の図に既存ネットワークと保存先を追記した。

レビュー履歴は **2026-12-30、U-05 / B-05-01（既存環境の調査）**。定期券メーターはローカルのままで信頼境界に変更がないため、製品の図は変更なし。T1 の観点から既存の公開経路を下記に分けて記録した。

前回レビューは **2026-12-28、U-04 / B-04-07（API-006・FE-005）**。検証のみで製品のデータ経路・信頼境界に変更がないため図は変更なし。T2 について、分離したローカル環境で Chrome から実 API を呼び、指定日のみ削除され前日分が残ることを確認。

レビュー履歴は **2026-12-26、U-04 / B-04-06（削除後の Dashboard 再取得）**。既存の GET /api/dashboard を利用し、信頼境界・保存先に変更がないため図は変更なし。先行する取得を中止し、古い応答による上書きを防ぐ。Chrome の模擬 API で先行応答を遅延させ、連続削除後の集計と出社ボタンを確認済み。

レビュー履歴は **2026-12-26、U-04 / B-04-05（History 画面の削除操作）**。既存の HTTP 経路と削除 API を利用し、信頼境界・保存先に変更がないため図は変更なし。ローカル開発時の構成を示す。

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
    Store -.-> SQL["U-07 で PostgreSQL 導入時に再評価［T4］"]
```

実線は現在のデータ経路を示す。破線は公開範囲を評価する際の別経路と、将来の確認点を示す。利用者に説明するときは、まず出社日・運賃・定期情報がどこに保存されるかをたどり、次にブラウザーから届く入力をサーバー側でどのように扱うかを説明する。

| ID | 脅威 | 現状と確認方法 |
| --- | --- | --- |
| T1 | 閲覧・更新・削除の権限がない人によるアクセス | ローカルでの単一利用を想定し、API は固定ユーザー ID を使う。所有者条件は別ユーザーの記録を対象外にするための制約で、呼び出し元の本人確認は未実装。共有環境への公開前に認証と公開範囲を見直す。履歴一覧・月別集計・削除の所有者条件は `AttendanceHistoryControllerTest` で確認済み。 |
| T2 | 不正な日付・ID・定期情報による誤処理 | サーバー側で日付範囲、正の記録 ID、定期情報の入力条件を検証する。履歴の逆転範囲・不正日付と削除時の不正 ID に対する `400` は `AttendanceHistoryControllerTest` で確認済み。B-04-05 では日付確認後に対象 ID を送信し、処理中は削除ボタンを無効化する。Chrome（模擬 API）でキャンセル、対象 ID、処理中の無効化、失敗時の警告と一覧保持、再試行後の一覧・月別集計更新を確認済み。 |
| T3 | API 応答のデータが画面で意図せず実行される | B-04-04 の履歴画面は API の値を React のテキストとして描画する。外部由来の値を HTML として挿入する変更が入る Bolt でこの経路を再評価する。 |
| T4 | SQL インジェクション | 現在はインメモリ保存のため SQL 実行経路がない。U-07 の PostgreSQL 導入時に保存経路と信頼境界を図に反映し、入力値のパラメータ化とクエリ生成のコードを確認する。 |

## 併設先の現状（B-05-01・B-05-02）

本人の初案と共有済みの出力を照合した。実線は設定で確認した転送・マウント、破線は本人の説明に基づく経路で、実通信は未確認。

```mermaid
flowchart LR
    Browser[ブラウザ] -. 画面取得 .-> Front[Cloudflare上のReact]
    Browser -. APIの接続先は未確認 .-> Funnel[Tailscale Funnel]
    subgraph Host[Ubuntu miniPC]
        Local[127.0.0.1:8000] --> Web
        subgraph Existing["takayama-pay_default（bridge）"]
            Web[Python Webコンテナ 8000/tcp] -. 接続設定は未確認 .-> DB[PostgreSQLコンテナ 5432/tcp]
        end
        Web -->|bind| App[既存アプリのディレクトリ]
        DB -->|volume| Data[takayama-pay_pgdata]
        Tunnel[cloudflared 稼働中・経路未確認]
    end
    Funnel --> Local
```

Funnelの転送先とWebコンテナのホスト側ポートが一致した。cloudflaredの稼働だけでは転送先を特定できない。新規アプリが既存の公開経路から到達できないことをU-10で検証する。

### 共存条件

- 定期券メーターは本人のスマホからTailscale VPN経由でホスト上のTailscale Serveに接続し、Nginxに転送する計画。ホストのループバックに割り当てるのはNginxのみ。NginxからSpring Boot、Spring BootからPostgreSQLへの通信はDockerネットワーク内で行う。本人限定アクセスの検証はU-10で行う。
- 既存Funnelの443番と転送先の127.0.0.1:8000は維持する。新規Web用には別の空きポートを配置時に確認し、既存の公開ルートに追加しない。cloudflaredの転送先は配置前に照合する。
- docker psで既存DBにホスト側の割り当てはなく、ssにも5432番の待ち受けはなかった。新規DBも専用Composeネットワーク内で5432/tcpを使い、ホストには公開しない。
- 既存のWeb用ディレクトリとDB用ボリュームを新規アプリにマウントしない。両コンテナの再起動設定はunless-stopped。取得時の負荷は低いが、ピーク時の余力と再起動後の復旧は未検証。
