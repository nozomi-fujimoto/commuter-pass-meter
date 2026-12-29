# AIDLC Unit/Bolt定義 v0.1

## 1. Purpose

このドキュメントは、Commuter Pass Meter のAIDLCを回すための作業分解単位を定義する。

- `Unit`: ユーザー価値または検証可能な成果で区切る開発単位
- `Bolt`: Unitを完了させるための小さな実装・検証タスク

Unitは「何ができるようになるか」を表し、Boltは「次に何を作るか」を表す。

## 2. Unit Definition

Unitは、AIDLCのDiscover、Define、Design、Develop、Learnを1周できる大きさにする。

### Unitの条件

- 1つ以上の受け入れ条件に対応している
- 実装後にユーザー操作またはテストで確認できる
- Backend、Frontend、Data、Testの境界をまたいでもよい
- 完了時にREADME、仕様、テスト計画のどれかが更新済みである
- 次のUnitに依存されても壊れにくい状態で終わる

### UnitのDone

- 対応するAcceptance Criteriaを満たしている
- 必要なUnit TestまたはAPI Testが追加されている
- 主要な手動確認手順が明確である
- 既存の主要テストが通っている
- [Unitごとの説明セッション](unit-teach-back.md)を実施し、ユーザーから理解確認完了の報告を受け、Learn Logに記録している

## 3. Bolt Definition

Boltは、1回のAI作業依頼または短い実装セッションで完了できる粒度にする。

### Boltの条件

- 1つの明確な成果物を持つ
- 変更範囲が狭い
- 完了判定がコマンド、テスト、画面確認のいずれかで可能
- 失敗時に差し戻しやすい
- 複数のBoltをまとめるとUnitが完了する

### BoltのDone

- 対象ファイルの変更が完了している
- 最小限の検証が実行済みである
- 次のBoltに必要な前提が満たされている
- 未解決事項がある場合は明記されている

## 4. Units

### U-00: Project Foundation

目的: Spring BootとReactを開発できる土台を作る。

対応範囲:

- 開発環境
- ディレクトリ構成
- 起動方法
- 基本CIまたはローカル検証コマンド

Done:

- BackendとFrontendがローカルで起動できる
- READMEに起動手順がある
- 最小のヘルスチェックまたは初期画面を確認できる

Bolts:

- B-00-01: Spring Bootプロジェクトを作成する
- B-00-02: Reactプロジェクトを作成する
- B-00-03: BackendのヘルスチェックAPIを追加する
- B-00-04: Frontendの初期画面を追加する
- B-00-05: READMEに起動手順と検証コマンドを追記する

### U-01: Commuter Pass Settings

目的: 定期情報を1件登録・更新できる。

対応AC:

- AC-001
- AC-002
- AC-012

Done:

- 定期情報の作成・取得・更新APIが動く
- 入力値バリデーションが動く
- 定期未登録時にSettingsへの導線を表示できる

Bolts:

- B-01-01: `CommuterPass` のEntity/Modelを実装する
- B-01-02: `CommuterPass` のRepositoryを実装する
- B-01-03: 作成・取得・更新Serviceを実装する
- B-01-04: `GET/POST/PUT /api/commuter-pass` を実装する
- B-01-05: 入力値バリデーションと400応答を実装する
- B-01-06: Settings画面のフォームを実装する
- B-01-07: Dashboardの定期未登録状態を実装する
- B-01-08: API TestとFrontend手動確認を追加する
- B-01-09: Frontendのタブ表示を画面コンポーネントへ分割する

### U-02: Attendance Recording

目的: 今日の出社を重複なく記録できる。

対応AC:

- AC-003
- AC-004
- AC-005
- AC-009

Done:

- 出社記録の作成APIが動く
- 同一日付の重複登録を防げる
- 定期期間外の日付を拒否できる
- 今日記録済み状態をDashboardに表示できる

Bolts:

- B-02-01: `AttendanceRecord` のEntity/Modelを実装する
- B-02-02: 日付重複を防ぐRepository制約を実装する
- B-02-03: 定期期間内外の判定Serviceを実装する
- B-02-04: `POST /api/attendance-records` を実装する
- B-02-05: 重複時の409応答を実装する
- B-02-06: 期間外登録時の400応答を実装する
- B-02-07: Dashboardの出社ボタンと記録済み状態を実装する
- B-02-08: Unit TestとAPI Testを追加する

### U-03: Dashboard Calculation

目的: 定期料金の回収状況をDashboardで確認できる。

対応AC:

- AC-006
- AC-007
- AC-008

Done:

- Dashboard APIが集計済みレスポンスを返す
- 回収前・回収後の表示が切り替わる
- 計算ロジックのUnit Testが通る

Bolts:

- B-03-01: 回収計算Serviceを実装する
- B-03-02: `GET /api/dashboard` を実装する
- B-03-03: 今月の出社回数集計を実装する
- B-03-04: 最近の出社履歴レスポンスを実装する
- B-03-05: Dashboardの回収率、差額、残り回数表示を実装する
- B-03-06: 回収前・回収後の文言切り替えを実装する
- B-03-07: UT-001からUT-003を実装する
- B-03-08: API-007を実装する
- B-03-09: 回収計算の値オブジェクト化とDashboard専用レスポンスDTOの分離

### U-04: Attendance History

目的: 出社履歴を確認・削除できる。

対応AC:

- AC-010
- AC-011

Done:

- 出社履歴一覧APIが動く
- 出社履歴削除APIが動く
- 削除後にDashboard集計が更新される

Bolts:

- B-04-01: `GET /api/attendance-records` を実装する
- B-04-02: 月別出社回数集計を実装する
- B-04-03: `DELETE /api/attendance-records/{id}` を実装する
- B-04-04: History画面の一覧表示を実装する
- B-04-05: History画面の削除操作を実装する
- B-04-06: 削除後のDashboard再取得を実装する
- B-04-07: API-006とFE-005を確認する

### インフラ学習の進め方（U-05〜U-11）

- Lv.3の到達目標は、本人が代替案と比較して設計根拠を説明し、障害例について観測結果から原因の候補を絞り、次の確認方法を選べること。
- Lv.4からはバックアップと復元、再起動後の復旧、公開範囲の検証を実践する。結果と再現手順を残す。
- 各Unitの初案は本人が考える。各Boltでは予想、実験、考察、自分の言葉での説明の順で進める。本人が担当する設定やテストを事前に決め、難しい設計はペアで進める。
- 障害の再現は隔離環境で行う。既存サービスの停止や実機再起動は、影響と復旧手順を説明して事前に本人の承認を得る。共有資料に秘密情報や端末識別情報を残さない。

### U-05: 既存環境とインフラ基礎

受け入れ条件：既存サービスの通信と保存先を図示し、障害時にどの順で確認するか説明できる。既存データの復元と再起動後の動作を記録する。

- B-05-01: 本人が既存構成図を描き、観測事実・推測・未確認の経路を区別する
- B-05-02: IP、ポート、HTTPの関係を、ブラウザから既存Webサービスへの通信で説明する
- B-05-03: Linuxのプロセス、systemdのサービス、起動設定、ログの関係を確認する
- B-05-04: 既存Composeのサービス、ネットワーク、ボリューム、再起動ポリシーを図に加える
- B-05-05: Funnel、Serve、cloudflaredの用途と到達範囲を調べ、既存の公開経路を特定する
- B-05-06: 既存アプリのDB・ファイル・復旧用設定を棚卸しし、別媒体へバックアップして隔離環境で復元を試す
- B-05-07: 復元確認後に停止時間・復旧手順・再接続方法を確認し、本人の承認を得て再起動後の既存サービスを検証する

### U-06: システム構成と非機能要件

受け入れ条件：設計案を比較し、本人限定のアクセス、既存サービスとの分離、許容停止時間とデータ損失の上限を根拠とともに合意する。

- B-06-01: 本人の構成案から通信経路、信頼境界、障害の影響範囲を図示する
- B-06-02: 費用、運用負担、資源、アクセス制御、復旧目標を比較して設計判断を記録する
- B-06-03: 障害例ごとに観測点、判定基準、切り戻し方法を定める

### U-07: DB設計と永続化

受け入れ条件：再起動後も記録と定期が残り、同じ利用者・同日の並行登録でも保存は1件に限られる。

- B-07-01: ER図と制約を設計し、運賃改定時の記録値と集計仕様を決める
- B-07-02: PostgreSQLのマイグレーションと開発用DBの起動手順を作る
- B-07-03: Repositoryとトランザクション境界を実装し、競合時の応答を確認する
- B-07-04: 実DBで並行登録、履歴削除、集計、再起動後の保持を自動テストする

### U-08: コンテナ化

受け入れ条件：開発環境で構成を再現でき、DBとAPIに外部から直接アクセスできず、再作成後もデータが残る。

- B-08-01: 本番用ビルドとWeb配信を構成する
- B-08-02: 専用Composeでネットワーク、保存領域、環境設定を分離する
- B-08-03: 起動・再作成と障害時のログを検証する

### U-09: miniPCへのデプロイ

受け入れ条件：外部公開せずにminiPC上で動作し、既存アプリへの影響がないことと切り戻しを確認する。

- B-09-01: 既存ポートと資源、秘密情報、配置先を確認し、切り戻し手順を用意する
- B-09-02: ローカル限定で配置し、両アプリの疎通と資源使用量を比較する
- B-09-03: 旧版への切り戻しを検証し手順を記録する

### U-10: 本人限定アクセス

受け入れ条件：本人のスマホからモバイル回線で利用でき、許可外の経路から画面とAPIに接続できない。

- B-10-01: スマホへのTailscale導入と本人限定のアクセス方針を確認する
- B-10-02: 既存Funnelと分離したHTTPS経路を構築する。Serveを第一候補とする
- B-10-03: 許可・拒否の両方と既存公開経路の維持を実機で確認する

### U-11: 運用とv1.0リリース

受け入れ条件：実機回帰、復旧、公開範囲の検証記録をそろえ、本人がリリース可否を判断できる。

- B-11-01: ログ、死活確認、バックアップの頻度と保管先を決めて運用手順を試す
- B-11-02: 隔離環境で復元と再起動後の復旧を検証し、実測値をU-06の目標と比較する
- B-11-03: スマホで回帰確認し、既存アプリの動作、本人限定アクセス、リリース判定を記録する

### U-12: MVP Experience Polish

目的: v1.0リリース後、1か月使い続けられる程度に、記録体験と表示を整える。

対応範囲:

- Success Criteria
- Manual Learn Test
- Regression Checklist

Done:

- 出社日にすぐ記録できる
- 数字の意味が直感的に分かる
- ポジティブな短い文言が表示される
- 回帰確認チェックリストが通る

Bolts:

- B-12-01: 出社記録後のポジティブ文言を実装する
- B-12-02: Dashboardの情報優先度とレイアウトを調整する
- B-12-03: Settingsの入力負担を下げる
- B-12-04: Historyの見返しやすさと削除成功通知を検討する
- B-12-05: Regression Checklistを実行する
- B-12-06: Learn Logを記録する

## 5. Recommended Execution Order

1. U-00: Project Foundation
2. U-01: Commuter Pass Settings
3. U-02: Attendance Recording
4. U-03: Dashboard Calculation
5. U-04: Attendance History
6. U-05: 既存環境とインフラ基礎
7. U-06: システム構成と非機能要件
8. U-07: DB設計と永続化
9. U-08: コンテナ化
10. U-09: miniPCへのデプロイ
11. U-10: 本人限定アクセス
12. U-11: 運用とv1.0リリース
13. U-12: MVP Experience Polish（リリース後）

## 6. AIDLC Loop per Unit

各Unitは以下のテンプレートで回す。

```text
Unit:
Hypothesis:
Target AC:
Bolts:
Implementation Notes:
Verification:
Learn:
Next:
```

## 7. Bolt Prompt Template

AIにBoltを依頼するときは、以下の形を使う。

```text
Bolt:
Goal:
Files likely involved:
Acceptance:
Verification command:
Constraints:
```

例:

```text
Bolt: B-03-01
Goal: 回収計算Serviceを実装する
Files likely involved: backend service and test package
Acceptance: UT-001からUT-003の期待値を満たす
Verification command: ./mvnw test
Constraints: ControllerやFrontendはまだ触らない
```
