# テスト計画 v0.1

## 1. Purpose

MVP の要件、API、計算ロジック、画面操作が受け入れ条件を満たすことを確認する。

## 2. Test Levels

### Unit Test

主にサービス層と計算ロジックを対象にする。

- 往復運賃の計算
- 通常運賃換算の累計額
- 定期料金との差分
- 回収率
- 損益分岐の出社回数
- 残り出社回数
- 定期期間内外の判定
- 入力値バリデーション

### API Test

Spring Boot REST API の正常系と異常系を対象にする。

- `GET /api/commuter-pass`
- `POST /api/commuter-pass`
- `PUT /api/commuter-pass/{id}`
- `GET /api/attendance-records`
- `POST /api/attendance-records`
- `DELETE /api/attendance-records/{id}`
- `GET /api/dashboard`

### Frontend Test

React 画面の表示状態と主要操作を対象にする。

- Dashboard の初期表示
- 出社ボタン押下
- 今日記録済み状態
- 定期未登録状態
- Settings の登録・編集
- History の一覧表示・削除

### Manual Learn Test

AIDLC の Learn フェーズとして、実利用時の体験を確認する。

- 出社日にすぐ記録できるか
- 数字の意味が直感的に分かるか
- 元が取れる前後の表示が嬉しいか
- 記録を続ける負担が小さいか
- 履歴を見返す意味があるか

## 3. Unit Test Cases

### UT-001: 回収前の集計を計算できる

Input:

```text
oneWayFare = 310
passPrice = 14200
attendanceCount = 12
```

Expected:

```text
roundTripFare = 620
normalFareTotal = 7440
difference = -6760
recoveryRate = 52.4
breakEvenAttendanceCount = 23
remainingAttendanceCount = 11
```

### UT-002: 回収済みの集計を計算できる

Input:

```text
oneWayFare = 310
passPrice = 14200
attendanceCount = 23
```

Expected:

```text
roundTripFare = 620
normalFareTotal = 14260
difference = 60
recoveryRate = 100.4
breakEvenAttendanceCount = 23
remainingAttendanceCount = 0
```

### UT-003: 出社回数0件の集計を計算できる

Input:

```text
oneWayFare = 310
passPrice = 14200
attendanceCount = 0
```

Expected:

```text
normalFareTotal = 0
difference = -14200
recoveryRate = 0
remainingAttendanceCount = 23
```

### UT-004: 定期開始日と終了日は記録可能日として扱う

Input:

```text
startDate = 2026-08-01
endDate = 2026-08-31
attendanceDate = 2026-08-01 or 2026-08-31
```

Expected:

```text
valid = true
```

### UT-005: 定期期間外の日付は記録不可として扱う

Input:

```text
startDate = 2026-08-01
endDate = 2026-08-31
attendanceDate = 2026-07-31 or 2026-09-01
```

Expected:

```text
valid = false
```

## 4. API Test Cases

### API-001: 定期情報を作成できる

Request:

```http
POST /api/commuter-pass
```

Expected:

```text
status = 200 or 201
created commuter pass is returned
```

### API-002: 不正な定期情報は作成できない

Input examples:

```text
empty fromStation
oneWayFare = 0
passPrice = 0
startDate > endDate
```

Expected:

```text
status = 400
```

### API-003: 出社記録を作成できる

Request:

```http
POST /api/attendance-records
```

Expected:

```text
status = 200 or 201
attendance record is returned
dashboard totals are updated
```

### API-004: 同じ日の出社記録は作成できない

Precondition:

```text
same userId, commuterPassId, attendanceDate already exists
```

Expected:

```text
status = 409
```

### API-005: 定期期間外の出社記録は作成できない

Expected:

```text
status = 400
```

### API-006: 出社履歴を削除できる

Request:

```http
DELETE /api/attendance-records/{id}
```

Expected:

```text
status = 200 or 204
record is removed
dashboard totals are recalculated
```

### API-007: Dashboard 集計を取得できる

Request:

```http
GET /api/dashboard
```

Expected:

```text
status = 200
response contains commuterPass, attendanceCount, normalFareTotal, difference, recoveryRate, remainingAttendanceCount, hasAttendedToday, recentAttendanceRecords
```

## 5. Frontend Manual Test Cases

### FE-001: 定期未登録時の Dashboard

Expected:

```text
calculation cards are not shown
settings navigation is shown
```

### FE-002: 定期登録後の Dashboard

Expected:

```text
commuter pass route, pass price, recovery rate, difference, remaining attendance count are shown
```

### FE-003: 出社ボタン押下

Expected:

```text
attendance record is created
button changes to recorded state
dashboard totals are updated
positive short message is shown
```

### FE-004: 今日記録済み状態

Expected:

```text
attendance button is disabled
recorded label is shown
```

### FE-005: History から記録を削除

Expected:

```text
record disappears from history
dashboard totals decrease
if deleted record is today, dashboard attendance button becomes available again
```

## 6. Regression Checklist

リリース前または大きな変更後に以下を確認する。

- 定期情報を登録できる
- 不正な定期情報を登録できない
- 出社記録を作成できる
- 同じ日付で重複登録できない
- 定期期間外の日付を登録できない
- 出社履歴を削除できる
- Dashboard の計算値が期待通りである
- 今日記録済み状態が正しく表示される
- 定期未登録状態が正しく表示される

## 7. Learn Log Template

実利用後に以下を記録する。

```text
date:
used_on_commute_day: yes/no
time_to_record:
felt_positive: yes/no
confusing_point:
wanted_change:
next_action:
```

## 8. U-03 Calculation Verification（2026-10-18）

B-03-01で `RecoveryCalculationServiceTest` を追加。UT-001〜003に加えて、定期料金と累計額の一致、回収後の残り回数0、負の出社回数拒否、int上限付近の金額・回数での累計を検証する。回収率は小数第1位に四捨五入する。

`cd backend && mvn test -e`: 全38 tests成功。`cd frontend && npm run build`: 成功。Dashboard APIと画面への接続は後続Boltで確認する。

## 9. U-03 Dashboard API Verification（2026-10-25）

`DashboardControllerTest` でAPI-007を実装。固定Clock（Asia/Tokyo、2026-10-25）と実Repositoryを使用し、テストごとにコンテキストを破棄して状態を分離する。

- 定期未登録時の404、出社0件時の集計
- 回収前の12回の集計、当月のみの出社回数、他ユーザー・他定期の記録の除外
- 登録順に依存しない出社日の降順と最近5件の上限
- 日付省略の出社記録APIからDashboardへの反映、回収済み23回の集計、今日の記録済み状態
- UTCとローカル日付が異なる時点でも、ローカルの今日を使用

`cd backend && mvn test -e`: 全42 tests成功。画面操作（FE-003/004）は画面接続後に確認する。

## 10. Dashboard Value Objects / DTO Verification（2026-10-25）

B-03-09で計算入力・計算結果を値オブジェクト化し、既存の計算テストを更新した。
`DashboardValueObjectTest` で回数・累計額の負数拒否、0の許可、回収率のnull・負数拒否、
小数第1位への四捨五入と100%超の許可を確認する。回収率が丸めで100.0%になっても、
差額が負なら未回収と判定する境界も確認する。

`DashboardDtoTest` で、専用DTOが従来のモデルと同じJSONを返すことを確認する
（定期情報の任意メモのnull・非null、および出社履歴の全項目）。
`cd backend && mvn test -e`: 全51 tests成功。

## 11. Dashboard Frontend Verification（2026-10-25）

B-03-05で `GET /api/dashboard` の集計値・今日の記録状態・最近の履歴を画面に接続。
初期表示、定期保存後、出社記録成功後、重複409後に集計を取得する。
取得失敗時は集計値を隠し、再読み込みを表示する。記録成功後は再取得に失敗しても
記録済み状態を保持する。定期未登録404と通信エラーを区別する。

`cd frontend && npm run build`: 成功。
`cd frontend && npm test`: 表示7 tests成功。既存のVite・ReactとNodeのテスト機能を使い、
Reactの静的レンダリングで回収前・回収後・0件・今日記録済み・定期未登録・初回取得失敗・
記録後再取得失敗時の表示を検証する。ブラウザ操作や通信シーケンスの自動テストではない。

ブラウザでの受け入れ確認（未実施）:

1. 定期未登録でSettingsへの導線だけが表示されることを確認する。
2. 今日を含む期間の定期を保存し、APIの集計値が表示されることを確認する。
3. 出社ボタンを押し、累計額・回数・回収率・残り回数・最近の履歴が更新されることを確認する。
4. ボタンが記録済みで無効になり、ページ再読み込み後も維持されることを確認する。
5. 定期の料金を変更し、集計値が再取得されることを確認する。
6. 集計取得を失敗させ、古い集計値が消え、再読み込みで復旧できることを確認する。
7. 記録成功後の集計取得だけを失敗させ、記録済み状態を保ったまま復旧できることを確認する。

FE-003/004のブラウザ操作による受け入れは継続。B-03-06の回収前後の文言切り替えは次の作業。

## 12. Settings Date Input Verification（2026-10-28）

開始日・終了日を数値キーボード対応のテキスト入力に変更した。数字は最大8桁とし、
8桁入力完了時に `YYYY/MM/DD` に整形する。保存時は実在する西暦0001〜9999年の日付を検証し、
APIには従来の `YYYY-MM-DD` を送る。既存の保存データもスラッシュ区切りで再表示する。

`npm test`: 全11 tests成功。連続入力、貼り付け、桁数制限、末尾削除・再入力、API形式への変換、
うるう年・非うるう年、存在しない月日、年0000・6桁年の拒否、開始日・終了日の入力設定を確認。
`npm run build`: 成功。今回の入力変更に対する実ブラウザでの確認は未実施。

変更前のDashboard画面との受け入れ項目については、ユーザーよりOKとの確認を受領。

日付入力の追加修正: 年4桁・月2桁を入力した時点で区切りを挿入する。自動追加した末尾の区切りをBackspaceで削除すると直前の数字も削除し、連続削除で空欄に戻せるようにした。区切り位置と連続削除のテストを追加。


## 13. Recovery Wording Verification（2026-11-03）

B-03-06で差額が負のときは未回収額と「あと N 回で定期代を回収」、
0以上のときはお得額と「今日までに N 円お得。定期代を回収しました！」を表示する。
回収率の丸めに依存せず、差額の符号で状態を判定する。

`npm test`: 全16 tests成功。回収前、回収後、損益一致（お得額0円・残り0回）、
集計取得失敗時に回収文言を表示しない状態を追加検証。
`npm run build`: 成功。`mvn test -e`: 全51 tests成功。
B-03-07のUT-001〜003は既存の `RecoveryCalculationServiceTest` で実装済み。

ブラウザ受け入れ確認（2026-11-03 ユーザーよりOKを受領）:

1. 今日を含む定期で、未回収額と残り回数が表示されることを確認する。
2. 出社を1件記録し、定期料金を往復運賃と同額に更新すると、お得額0円・回収済み・残り0回になることを確認する。
3. 定期料金を往復運賃より低く更新し、お得額が差額と一致することを確認する。
4. 定期料金を累計額より高く更新し、未回収表示へ戻ることを確認する。
5. 開始日・終了日の連続入力、自動区切り、Backspaceによる削除を確認する。

2026-11-03: ユーザーより「受け入れテストOKです」との報告を受領し、U-03をdoneに更新。次はU-04 / B-04-01へ進む。


## 14. Attendance History API Verification（2026-11-03）

B-04-01で `AttendanceHistoryControllerTest` を追加。

- 定期未登録・履歴なしでも200と空配列
- 他ユーザーの除外、複数定期の履歴、出社日の降順、記録時点の運賃・作成日時・レスポンス項目
- 開始日・終了日を含む絞り込み、片側だけの指定、該当なし
- 逆転範囲・不正日付の400

専用のSpringコンテキストとテストごとの破棄で、既存テストのin-memoryデータから分離する。
`mvn test -e`: 全55 tests成功。画面接続・月別集計・削除は後続Boltで扱う。

## Release v1

計画段階。各項目の環境、期待値、実測結果、未解決事項を残す。

- Mac停止・スマホのWi-Fiオフで定期設定、出社登録、履歴表示、削除と再集計を確認する。
- 本人の許可端末から利用でき、VPN切断時と許可外端末からは画面・APIへ接続できない。既存の公開経路からも定期券メーターに到達できないことを確認する。
- 同日並行登録後も記録は1件。再起動後の定期・履歴・集計が一致し、既存アプリも稼働する。
- 隔離環境でバックアップを復元し、件数・代表値・復旧時間・復元時点を確認してU-06の目標と照合する。
- 隔離環境で画面が開くが履歴を取得できない状況を作り、本人が通信結果とログから原因箇所を絞り、復旧と再確認の手順を説明する。
