# AIDLC Progress

## Current Focus

- Unit: U-05 既存環境とインフラ基礎
- Status: learning
- Active Bolt: なし（U-05 振り返り記録済み・完了報告待ち）
- Last Updated: 2026-12-31

## Unit Progress

| Unit | Status | Current Bolt | Verification | Notes |
| --- | --- | --- | --- | --- |
| U-00 Project Foundation | done |  | `mvn -Dmaven.repo.local=/private/tmp/commuter-pass-meter-m2 test`, `npm run build`, `npm audit --audit-level=moderate` | Spring BootとReactの最小構成、Health API、初期Dashboardを追加 |
| U-01 Commuter Pass Settings | done |  | `mvn test -e`, `npm run build` | 定期情報API、Settings画面、Dashboard表示、API/ドメイン/JSON Test、Frontendコンポーネント分割を実装済み |
| U-02 Attendance Recording | verifying |  | `mvn test -e`, `npm run build` | 出社記録API、日付重複防止、定期期間外拒否、今日の記録済み状態、Dashboard出社ボタンを実装済み。受け入れ確認へ進む |
| U-03 Dashboard Calculation | done |  | `mvn test -e`（51 tests成功）、`npm test`（16 tests成功）、`npm run build` | 2026-11-03 ユーザーより受け入れテストOKを受領。実装・受け入れ済み。同日ユーザーより理解確認完了の明示を受領 |
| U-04 Attendance History | done | | `mvn test -e`（全60 tests成功）、`npm test`（全16 tests成功）、`npm run build` | 2026-12-28 AC-010・AC-011の受け入れOKを受領。理解確認完了の報告を受けLearn Logに記録済み |
| U-05 既存環境とインフラ基礎 | learning | | 既存構成図と共有された調査結果を照合 | 2026-12-30 受け入れOKを受領。12月31日に振り返りを記録。本人の理解確認完了報告待ち |
| U-06 システム構成と非機能要件 | todo |  |  | リリース準備 |
| U-07 DB設計と永続化 | todo |  |  | リリース準備 |
| U-08 コンテナ化 | todo |  |  | リリース準備 |
| U-09 miniPCへのデプロイ | todo |  |  | リリース準備 |
| U-10 本人限定アクセス | todo |  |  | リリース準備 |
| U-11 運用とv1.0リリース | todo |  |  | v1.0判定 |
| U-12 MVP Experience Polish | todo |  |  | リリース後の改善 |

## Bolt Progress

| Bolt | Status | Result | Verification | Notes |
| --- | --- | --- | --- | --- |
| B-00-01 | done | Spring Bootプロジェクトを `backend/` に作成 | `mvn -Dmaven.repo.local=/private/tmp/commuter-pass-meter-m2 test` | Web/Validation/Test starter |
| B-00-02 | done | Reactプロジェクトを `frontend/` に作成 | `npm run build` | Vite + React + TypeScript |
| B-00-03 | done | `GET /api/health` を追加 | `mvn -Dmaven.repo.local=/private/tmp/commuter-pass-meter-m2 test` | Foundation確認用API |
| B-00-04 | done | Frontendの初期Dashboard画面を追加 | `npm run build` | 定期未登録状態の入口 |
| B-00-05 | done | READMEに起動手順と検証コマンドを追記 | Manual | Backend/Frontend手順 |
| B-01-01 | done | `CommuterPass` modelと値オブジェクトを追加 | `mvn -Dtest=CommuterPassValueObjectTest,CommuterPassJsonTest test` | 固定ユーザー前提。StationName/FareAmount/PassPeriod/PassMemoで不変条件を保持 |
| B-01-02 | done | in-memory `CommuterPassRepository` を追加 | `mvn -q -DskipTests compile` | 有効な定期情報は同一ユーザー1件に制限 |
| B-01-03 | done | 作成・取得・更新Serviceを追加 | `mvn -q -DskipTests compile` | Requestを値オブジェクトへ変換してから保存 |
| B-01-04 | done | `GET/POST/PUT /api/commuter-pass` を追加 | `mvn -q -DskipTests compile` | PUTはAPI設計に合わせて `/api/commuter-pass/{id}` |
| B-01-05 | done | 入力値バリデーションと400/404応答を追加 | `mvn -Dtest=CommuterPassValueObjectTest,CommuterPassJsonTest test` | DTOではなく値オブジェクトでドメイン制約を検証 |
| B-01-06 | done | Settings画面のフォームを追加 | `npm run build` | 作成済みの場合は更新として保存 |
| B-01-07 | done | Dashboardの定期未登録/登録済み表示を追加 | `npm run build` | 未登録時はSettings導線、登録済みは区間・料金・期間を表示 |
| B-01-08 | done | API Testとドメイン/JSON Testを追加し、Frontend buildも確認済み | `mvn test -e`, `npm run build` | Spring Boot API Testを含む全Backend Testが完走。`frontend/src/main.tsx` の構造改善はこのBoltから切り離す |
| B-01-09 | done | Frontendのタブ表示を画面コンポーネントへ分割 | `npm run build` | `main.tsx` をReactエントリーポイントに寄せ、`App`、`SideNav`、`DashboardView`、`SettingsView`、`HistoryView` などへ責務を分けた |
| B-02-01 | done | `AttendanceRecord` modelを追加 | `mvn -Dtest=AttendanceRecordControllerTest,InMemoryAttendanceRecordRepositoryTest,CommuterPassValueObjectTest test -e` | 固定ユーザー前提。出社日、定期ID、往復運賃、作成日時を保持 |
| B-02-02 | done | 日付重複を防ぐin-memory Repository制約を追加 | `mvn -Dtest=InMemoryAttendanceRecordRepositoryTest test -e` | 同一ユーザー・同一日付の重複を拒否 |
| B-02-03 | done | 定期期間内外の判定をServiceへ追加 | `mvn -Dtest=AttendanceRecordControllerTest,CommuterPassValueObjectTest test -e` | `PassPeriod.contains` で開始日・終了日を含む範囲判定 |
| B-02-04 | done | `POST /api/attendance-records` を追加 | `mvn -Dtest=AttendanceRecordControllerTest test -e` | 日付未指定時はサーバーの今日で記録 |
| B-02-05 | done | 重複時の409応答を追加 | `mvn -Dtest=AttendanceRecordControllerTest test -e` | `DuplicateAttendanceRecordException` を409へ変換 |
| B-02-06 | done | 期間外登録時の400応答を追加 | `mvn -Dtest=AttendanceRecordControllerTest test -e` | `InvalidAttendanceRecordException` を400へ変換 |
| B-02-07 | done | Dashboardの出社ボタンと記録済み状態を追加 | `npm run build` | `GET /api/attendance-records/today` で今日の状態を読み込み、記録済み時はボタンを無効化 |
| B-02-08 | done | Unit TestとAPI Testを追加 | `mvn test -e`, `npm run build` | Backend 19 tests成功。Frontend production build成功 |
| B-03-01 | done | 回収計算Serviceと計算結果recordを追加 | `mvn test -e`（全38 tests成功） | UT-001〜003、損益一致、回収後、負数拒否、大きな累計金額の6 tests。API・画面接続は後続Bolt |
| B-03-02 | done | `GET /api/dashboard` と集計用Service・Responseを追加 | `mvn test -e`（全42 tests成功） | 定期未登録404、0件・回収前・回収後の集計、対象ユーザー・定期の絞り込み |
| B-03-03 | done | 今月の出社回数と今日の記録状態を集計 | `DashboardControllerTest` | 注入Clockのローカル日付・年月で判定 |
| B-03-04 | done | 最近の出社記録を出社日の降順で最大5件返す | `DashboardControllerTest` | 挿入順と異なるデータで検証 |
| B-03-08 | done | API-007を実装 | `DashboardControllerTest`（4 tests成功） | 出社APIからの集計更新を含む。FEの確認は後続Bolt |
| B-03-09 | done | AttendanceCount・NormalFareTotal・FareDifference・RecoveryRateと専用レスポンスDTOを追加 | `mvn test -e`（全51 tests成功） | 計算入力・結果は値オブジェクト、API境界で数値化。既存JSONを維持 |
| B-03-05 | done | Dashboard APIの画面接続と集計値・最近の履歴表示 | `npm run build`、`npm test`（7 tests成功） | 出社記録・定期保存後に再取得。失敗時は集計値を隠し再読み込み導線を表示。2026-11-03 U-03受け入れOKを受領 |

| B-03-06 | done | 未回収額・残り回数と回収後のお得額・達成文言を切り替える | `npm test`（16 tests成功）、`npm run build` | 差額0も回収済み。差額の符号で判定し、データ取得失敗時には表示しない |
| B-03-07 | done | B-03-01で実装済みのUT-001〜003を再確認 | `mvn test -e`（全51 tests成功） | `RecoveryCalculationServiceTest` の回収前・回収後・0件の期待値がテスト計画と一致 |

| B-04-01 | done | 出社日の降順で固定ユーザーの履歴を返す一覧APIと期間絞り込みを追加 | `mvn test -e`（全55 tests成功） | 全定期を対象。期間境界を含み、不正日付・逆転範囲は400。専用DTOで記録時点の運賃を返す |
| B-04-02 | done | 月別出社回数の集計APIを追加 | `mvn test -e`（全57 tests成功） | 履歴一覧と同じ日付条件で絞ってから集計し、新しい年月順に返す |
| B-04-03 | done | 出社履歴削除APIを追加 | `mvn test -e`（全60 tests成功） | 固定ユーザーの記録のみ削除。削除後の履歴・月別集計・Dashboard APIへの反映を確認 |
| B-04-04 | done | History画面に出社日・通常運賃換算額・月別出社回数を表示 | `npm test`（全16 tests成功）、`npm run build`、Chromeで表示確認 | API応答を模擬し、一覧・空の状態・エラー・再読み込みの復旧を確認 |
| B-04-05 | done | History画面で日付確認後に削除し、一覧と月別集計を再取得 | `npm test`（16件成功）、`npm run build`、Chrome（模擬API） | キャンセル、対象ID、処理中の無効化、失敗時の警告と一覧保持、再試行後の更新を確認 |
| B-04-06 | done | 削除成功後にDashboardを再取得 | `npm test`（16件成功）、`npm run build`、Chrome（模擬API） | 連続削除で先行応答を遅延。2回・800円から0回・0円への更新と出社ボタンの再有効化を確認 |
| B-04-07 | done | API-006・FE-005成功 | `mvn test -e`（60件）、`npm test`（16件）、`npm run build`、Chrome＋実API（分離環境、確認ダイアログは自動承認） | 2026-12-28分を削除（204）。前日分のみ残り、月別・総回数2→1、累計1,240円→620円、出社ボタン再有効化を確認 |
| B-05-01 | done | 既存構成図を脅威モデルに記録 | 本人の初案と共有済みのdocker ps、tailscale serve statusを照合 | 実通信と保存先は未確認 |
| B-05-02 | done | 既存アプリとの共存条件を整理 | ss、docker ps・inspect・stats、Funnel設定を照合 | 本人がNginxの転送とDBの内部通信を説明。cloudflaredの転送先は配置前に要確認 |

## Decisions

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-08-08 | Progress StateをUnit/Boltとは別モジュールとして管理する | Unit/Boltは作業分解、Progress Stateは進行台帳として責務を分けるため |
| 2026-08-09 | BackendはSpring Boot、FrontendはVite + React + TypeScriptで開始する | MVPのAPI/画面を小さく実装しやすく、既存資料の想定構成に合うため |
| 2026-08-12 | U-01の初期Repositoryはin-memoryで実装する | U-06で永続化を扱うため、まずAPI/Service境界と画面連携を固める |
| 2026-08-16 | ドメインモデルの各フィールドは原則としてプリミティブ型を直接持たず、recordで定義した値オブジェクトで表現する | ドメイン駆動の方針に合わせ、StationName/FareAmount/PassPeriod/PassMemoやAttendanceRecordの各値オブジェクトが不正状態を拒否するため |
| 2026-08-17 | `frontend/src/main.tsx` のコンポーネント分割はB-01-09で扱う | 現在のBoltはAPI TestとU-01の動作確認に集中し、画面構造の改善を別Boltとしてレビューしやすくするため |
| 2026-09-23 | U-02では出社記録日をAPIリクエストで任意指定できるが、画面操作ではサーバーの今日を使う | 通常利用の操作を簡潔に保ちつつ、重複・期間外のAPI Testを安定して実行するため |
| 2026-10-18 | B-03-01はRepositoryに依存しない純粋な計算Serviceとし、金額累計はlong、回収率はBigDecimalの小数第1位HALF_UPとする | UT-001〜003の期待値に合わせ、整数の桁あふれと浮動小数の丸め誤差を避けるため |

| 2026-10-25 | Dashboardは現在有効な定期・ユーザーの記録を集計し、最近の履歴は出社日の降順で最大5件返す | API契約を具体化し、過去の別定期の記録が混入することを避けるため。金額計算は既存のACの式に従い現在の定期運賃を使用する |

| 2026-10-25 | 計算の入力・結果を値オブジェクトで表し、DashboardのAPI専用DTOで数値・日付に変換する | 業務制約を型で保護し、ドメインモデルとAPI契約の変更を分離するため。既存JSON項目は維持する |

| 2026-11-03 | 履歴一覧は固定ユーザーの全定期を対象にし、出社日の降順で返す | 過去の定期の記録も見返せるようにする。Dashboardの現在有効な定期の集計とは用途が異なるため |
| 2026-12-28 | 部分的な実装（B）を基本とし、難しい設計課題ではペアプログラミング（C）を採用する | 設計と非機能要件を重点的に学び、ユーザー自身が重要な処理やテストを書いて設計判断を検証するため |
| 2026-12-28 | U-05〜U-11で個人向け実機リリースを優先。旧U-05はU-12、旧U-06の永続化はU-07に移す | 既存miniPCを活用し、Lv.3の設計判断・障害切り分けとLv.4の復元・再起動・公開範囲検証を学ぶ。過去の記録の番号は当時の計画を示す |
| 2026-12-30 | 実機リリース優先。U-05は既存構成と共存条件に絞り、v1.0後にローカルKubernetes、ECS・EKSを検証する | 基礎演習はtakayama-pay側で行い、定期券メーターは既存miniPCでの本人限定利用を先に実現する |

## Blockers

| Date | Scope | Blocker | Needed Action |
| --- | --- | --- | --- |

## Learn Log

| Date | Unit | Observation | Next Action |
| --- | --- | --- | --- |
| 2026-10-18 | U-02 / U-03 | 既存32 testsとFrontend build成功。AC-003の累計額更新はDashboard連携に依存し、画面操作も未確認のためU-02はverifyingを維持。B-03-01の計算例と境界値は成功 | B-03-02でDashboard APIを実装し、画面連携後にFE-003/004を確認する |

| 2026-10-25 | U-03 | API-007と全42 tests成功。出社APIから累計額・今日の記録状態への反映を確認 | B-03-05でDashboard画面にAPIを接続し、B-03-06で回収前後の文言を切り替える。U-02のFE-003/004もそこで確認 |

| 2026-10-25 | U-03 | B-03-05の本番ビルドと表示7 tests成功。Dashboard APIに今日の記録状態も統一し、記録成功後の再取得失敗でも記録済み表示を保持 | B-03-06で回収前後の文言を追加し、ブラウザで定期保存・出社・再読み込み・エラー復旧を確認。U-02はverifyingを維持 |

| 2026-10-28 | U-01 / U-03 | ユーザーより画面との受け入れ項目はOKとの確認。追加指摘の日付入力を年4桁・数字8桁入力後の自動整形に修正し、Frontend全11 testsと本番ビルド成功 | 新しい日付入力のブラウザ確認。B-03-06の回収前後の文言切り替えは継続 |

| 2026-11-03 | U-03 | B-03-06の文言切り替えを実装。Frontend 16 tests・本番ビルド・Backend 51 tests成功。B-03-07は既存テストで充足することを確認 | U-03をverifyingへ。ブラウザで回収前後・損益一致と日付入力を受け入れ確認し、U-03完了後にU-04へ進む |

| 2026-11-03 | U-03 | ユーザーより受け入れテストOKを受領。U-03をdoneへ更新 | 次はU-04 / B-04-01（出社履歴一覧API）。U-04の実装は未着手 |

| 2026-11-03 | U-04 | B-04-01のAPIテスト4件を追加し、全55 tests成功。初回実行で既存テストのデータ混入を検出し、専用コンテキストで分離 | B-04-02で月別出社回数を集計する。画面接続・削除は後続Bolt |

| 2026-11-03 | U-03 / U-04 | ユーザーの希望により、各Unit末尾へ別Codex会話で教える理解確認を追加。U-03をlearningに戻し、着手済みU-04の成果を保持 | `docs/unit-teach-back.md` のプロンプトを新規会話へ貼り、U-03を説明する。完了報告後にU-04 / B-04-02を再開 |

| 2026-11-03 | U-03 | 別Codex会話の振り返り後、開発側とコードの動作を確認。出社APIは履歴1件を保存し、Dashboard APIは対象履歴の件数と現在の定期情報から再計算することを説明。記録時点の往復運賃と現在運賃による累計の違い、回収率の丸めと差額による回収判定、0円の値オブジェクトでの拒否、保存成功・集計取得失敗時の表示を確認 | ユーザーより「U03の理解は完了としてください」と明示を受領しdoneへ。U-04 / B-04-02を次の作業とする |
| 2026-11-03 | U-03 | 計算単体テストは正しい入力に対する計算結果を確認し、画面までの動作は保証しないことを説明。APIテストはMockMvcで実装済みでmvn testに含まれる。push・PR時の自動実行はPhase 6の予定で未導入と確認 | 記録当時の運賃を合計する方式は将来案として区別し、今回の仕様変更は行わない。理解確認で挙がった要確認事項の確認を完了 |
| 2026-12-28 | U-04 | ユーザーから理解確認OKの報告を受領。月別集計と詳細の関係、履歴の取得・削除・再読み込み、取得失敗時の表示意図、排他制御の必要性、削除テストの観点を説明できた。Dashboard再取得の仕組み、既存テストの内容、DBの重複防止制約が振り返り時の未確認事項。 | Dashboard再取得と同日重複の防止・排他制御をコードとテストで復習する。削除成功通知、テストを学ぶ開発フロー、DB制約、運賃改定時の片道価格の保持方針を検討事項として残す。 |
| 2026-12-31 | U-05 | 既存Docker構成、Funnel公開、Nginx案のポート分離、内部通信、資源不足の影響、マウントと永続化を説明。説明し直す中でComposeのサービス名、API非公開の効果、FunnelとVPNの違い、CPU使用率が100%を超える場合の解釈について理解が進んだ。 | U-06で本人限定のVPN経路を図示し、CPU・メモリ・ディスクの余裕の判断基準、制限の要否、障害切り分け手順を検討。U-08で再作成時のデータ保持、U-09で実機のポート・Nginx案と両アプリの資源使用量、U-10で許可・拒否を検証する。 |
