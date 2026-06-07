# 捷運點減廢生活圈 UI Prototype

這份前端是依照提案圖的 6 個手機畫面重新切成 React + Vite prototype：

1. 規劃乘車與減廢路線
2. 設定商品預算、額外票價、步行距離與捷運點
3. 沿線地圖與站點優惠
4. 沿線推薦優惠列表
5. 商品詳情與預估總成本
6. 兌換成功 QR Code

另外補了一個「商家即時上架」頁，會優先呼叫後端 `POST /api/merchant/offers`，如果後端沒開，會先存在前端 localStorage。

## 啟動後端

在你的後端 repo：

```bash
python -m venv .venv
source .venv/bin/activate   # Windows 可用 .\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 啟動前端

```bash
cd metro-points-ui
npm install
npm run dev
```

如果後端不是跑在 `http://127.0.0.1:8000`，請新增 `.env`：

```bash
VITE_API_BASE=http://你的後端網址
```

## 後端資料串接

目前前端會呼叫：

- `GET /api/stations`
- `GET /api/offers`
- `POST /api/recommendations`
- `GET /api/map-data?start_station=...&end_station=...`
- `POST /api/merchant/offers`

若 API 失敗，前端會使用 `src/data/fallbackData.js` 裡的假資料，方便報告 demo 不受後端影響。
