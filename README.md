# Commuter Pass Meter

会社に行くのが少し嬉しくなるための、定期券回収メーターアプリです。

定期区間と定期料金を登録し、出社した日に「出社」ボタンを押すことで、定期を買わずに通常運賃で通勤した場合の金額を積み上げます。定期料金との差分、回収率、元が取れるまでの残り回数を表示し、出社するたびに「得した」感覚を得られる体験を作ります。

## 想定構成

- Frontend: React
- Backend: Spring Boot REST API
- Database: 現在はインメモリ保存。U-07でPostgreSQLを導入予定
- Auth: 現在はローカル単一利用。v1.0では本人限定のアクセスを検証予定

## MVP

- 定期情報を登録する
- 今日の出社を記録する
- 出社履歴を確認する
- 定期料金に対する回収率と差額を見る

## Development

### Backend

```bash
cd backend
mvn spring-boot:run
```

Health check:

```bash
curl http://localhost:8080/api/health
```

Test:

```bash
cd backend
mvn test
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend verification:

```bash
cd frontend
npm test
npm run build
```

Open:

```text
http://localhost:5173
```

## Documents

- [AIDLC要件定義](docs/aidlc-requirements.md)
- [AIDLC Unit/Bolt定義](docs/aidlc-units-and-bolts.md)
- [AIDLC Progress State](docs/aidlc-progress-state.md)
- [AIDLC Progress](docs/aidlc-progress.md)
- [脅威モデリング図](docs/threat-model.md)
- [受け入れ条件](docs/acceptance-criteria.md)
- [テスト計画](docs/test-plan.md)
- [画面設計](docs/screen-design.md)
- [API設計](docs/api-design.md)
- [データモデル](docs/data-model.md)
- [開発ロードマップ](docs/roadmap.md)
