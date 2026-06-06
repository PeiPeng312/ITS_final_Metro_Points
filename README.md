# 捷運點減廢生活圈 — 後端

Web Prototype 後端：TDX 臺北捷運路線規劃、沿線站篩選與減廢優惠推薦。

**技術**：Python、FastAPI、TDX（TRTC）、CSV 優惠資料

## 環境與啟動

```powershell
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

- API 文件：<http://127.0.0.1:8000/docs>
- 未設定 TDX 時，使用 `data/*_demo.json` 即可運作
- TDX 快取更新：`python scripts/fetch_tdx.py` 或 `POST /api/admin/refresh-tdx`

## API

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/api/stations` | 捷運站列表 |
| POST | `/api/route` | 起訖站 → 沿線站 |
| GET | `/api/offers` | 全部減廢優惠 |
| POST | `/api/recommendations` | 路線 + 推薦 + 理由 |
| GET | `/api/map-data` | 地圖座標與路徑優惠 |
| POST | `/api/merchant/offers` | 商家上架 |
| GET | `/api/merchant/dashboard` | 商家成效（模擬） |
| POST | `/api/admin/refresh-tdx` | 更新 TDX 快取 |

### 前端串接

- 站點下拉：`GET /api/stations` → `stations[].station_name`
- 推薦：`POST /api/recommendations`（`start_station`、`end_station`、`user_points`、`departure_time`）
- 結果：`route.stations`、`recommendations[].reasons`
- Base URL 建議以環境變數設定，遠端連線需 `--host 0.0.0.0` 或部署至雲端

## 專案結構

```
metro-food-backend/
├── app/                    # 應用程式
├── data/                   # 優惠 CSV、站點快取
├── docs/                   # 文件
├── scripts/fetch_tdx.py
├── requirements.txt
└── .env.example
```

## 推薦演算法

規則式加權評分，詳見 [docs/recommendation-scoring.md](docs/recommendation-scoring.md)。
