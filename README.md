# 捷運點減廢生活圈

Web Prototype：TDX 臺北捷運路線規劃 + 沿線減廢優惠推薦。

**技術**：Python FastAPI（後端）、React + Vite（前端）、TDX TRTC、CSV 優惠資料

---

## 快速啟動（前後端各一個終端機）

### 終端機 1 — 後端

```powershell
# 在專案根目錄
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env        # 填入 TDX_CLIENT_ID / TDX_CLIENT_SECRET
uvicorn app.main:app --reload
```

- API 文件：<http://127.0.0.1:8000/docs>
- 未設定 TDX 時，使用 `data/*_demo.json` 仍可運作
- TDX 快取更新：`python scripts/fetch_tdx.py`

### 終端機 2 — 前端

```powershell
cd frontend\metro-points-ui
npm install
# 若後端不在 127.0.0.1:8000：
# 複製 .env.example → .env 並修改 VITE_API_BASE
npm run dev
```

瀏覽器開前端網址（通常 <http://localhost:5173>），不是 8000。

---

## API

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/api/stations` | 捷運站列表（下拉選單） |
| POST | `/api/route` | 起訖站 → 沿線站 |
| GET | `/api/offers` | 全部減廢優惠（含商家上架） |
| POST | `/api/recommendations` | 路線 + 推薦 + 理由 |
| GET | `/api/map-data` | 地圖座標與路徑優惠 |
| POST | `/api/merchant/offers` | 商家上架 |
| GET | `/api/merchant/dashboard` | 商家成效（模擬） |
| POST | `/api/admin/refresh-tdx` | 更新 TDX 快取 |

### `POST /api/recommendations` body

```json
{
  "start_station": "中山站",
  "end_station": "市政府站",
  "user_points": 120,
  "departure_time": "18:30",
  "stop_station": "台北車站",
  "budget": 150,
  "max_walk_m": 500,
  "extra_fare": 20,
  "extra_time_min": 10
}
```

選填欄位（`stop_station`、`budget`、`max_walk_m`、`extra_fare`、`extra_time_min`）若不傳則不篩選。

---

## 專案結構

```
ITS_final_Metro_Points-main/
├── app/                        # FastAPI 後端
│   ├── main.py
│   ├── config.py
│   ├── tdx_client.py
│   ├── route_service.py
│   ├── offer_service.py
│   ├── recommendation_service.py
│   ├── schemas.py
│   └── utils.py
├── data/
│   ├── offers_seed.csv         # 種子優惠（10 筆）
│   ├── stations_demo.json      # 無 TDX 時備援
│   └── line_stations_demo.json
├── docs/
│   └── recommendation-scoring.md
├── frontend/
│   └── metro-points-ui/        # React + Vite 前端
│       ├── src/
│       │   ├── App.jsx
│       │   ├── api/metroApi.js
│       │   ├── pages/
│       │   ├── components/
│       │   └── data/fallbackData.js
│       └── .env.example
├── scripts/fetch_tdx.py
├── requirements.txt
└── .env.example
```

## 推薦演算法

規則式加權評分，詳見 [docs/recommendation-scoring.md](docs/recommendation-scoring.md)。
