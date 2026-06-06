# 推薦系統 — 加權評分說明

本文件描述 `POST /api/recommendations` 的推薦邏輯。實作位於 `app/recommendation_service.py`。

## 流程概覽

```
起訖站 → find_route() 計算路徑
       → 篩選 station_name 在路徑上的優惠（offers_seed.csv）
       → 每筆優惠 calc_offer_score() 計分
       → 依 score 降序排序，回傳 top_k（預設 10）
```

找不到路線時回傳空推薦列表；每筆推薦附 `score` 與 `reasons[]` 供前端顯示。

## 評分因子

各因子分數加總為最終 `score`。同一筆優惠可能同時符合多項，理由會全部列入 `reasons`。

### 1. 站點位置（路徑相關性）

比對優惠的 `station_name` 與路徑 `route_keys`（正規化後站名，不含「站」字尾）。

| 條件 | 分數 | reasons 文字 |
|------|------|--------------|
| 位於目的站（路徑最後一站） | +40 | 位於目的站附近 |
| 位於起點站（路徑第一站） | +30 | 位於起點站附近 |
| 位於沿線其他站 | +25 | 位於沿線站點 |
| 不在路徑上 | −100 | 不在沿線路徑上 |

> 篩選階段已排除非沿線優惠；若仍進入評分，−100 確保不會被推薦。

### 2. 捷運點是否足夠

比對使用者 `user_points` 與優惠 `metro_points`（或 `required_points`）。

| 條件 | 分數 | reasons 文字 |
|------|------|--------------|
| user_points ≥ 所需點數 | +20 | 捷運點足夠折抵 |
| 不足 | −20 | 捷運點不足 |

### 3. 領取時間

比對 `departure_time`（請求 body，格式 `HH:MM`）與優惠 `pickup_start`～`pickup_end`。

| 條件 | 分數 | reasons 文字 |
|------|------|--------------|
| 出發時間在可領取時段內 | +20 | 領取時間符合 |
| 不在時段內 | −10 | 領取時間可能不符合 |

### 4. 距離捷運站

依優惠欄位 `distance_m`（公尺）。

| 條件 | 分數 | reasons 文字 |
|------|------|--------------|
| ≤ 200 m | +15 | 距離捷運站 200 公尺內 |
| ≤ 500 m | +10 | 距離捷運站步行可達 |
| > 500 m | +3 | （無額外理由） |

### 5. 剩餘名額

依優惠欄位 `remaining`。

| 條件 | 分數 | reasons 文字 |
|------|------|--------------|
| ≤ 3 | +15 | 剩餘數量少，建議優先領取 |
| ≤ 6 | +10 | 剩餘名額有限 |
| > 6 | 0 | — |

### 6. 出清急迫度

依優惠欄位 `expire_level`（或 `urgent_level`）。

| 計算 | reasons 文字 |
|------|--------------|
| score += expire_level × 3 | expire_level ≥ 4 時顯示「商品即將出清」 |

## 排序與輸出

1. 所有候選優惠依 `score` **由高到低**排序。
2. 優先回傳 `score > 0` 的項目。
3. 若全部 ≤ 0，仍回傳分數最高者（最多 `top_k` 筆）。
4. 回應結構：

```json
{
  "route": { "line_id", "line_name", "transfer_required", "stations" },
  "recommendations": [
    { "...offer 欄位...", "score": 95, "reasons": ["位於目的站附近", "..."] }
  ],
  "message": null
}
```

## 資料來源

| 項目 | 來源 |
|------|------|
| 路線與沿線站 | TDX 快取（`data/stations_cache.json`、`data/line_stations_cache.json`）或 demo 備援 |
| 優惠內容 | `data/offers_seed.csv` |
| 站名比對 | `app/utils.py` — 臺/台統一、比對時忽略「站」字尾 |

## 範例心算

中山站 → 台北車站，`user_points: 80`，`departure_time: 18:30`  
北車便當（台北車站、50 點、18:00–20:00、300 m、remaining 3、expire_level 5）：

| 因子 | 得分 |
|------|------|
| 目的站 | +40 |
| 點數足夠 | +20 |
| 時間符合 | +20 |
| 距離 300 m | +10 |
| 剩餘 ≤ 3 | +15 |
| expire_level 5 × 3 | +15 |
| **合計** | **120** |
