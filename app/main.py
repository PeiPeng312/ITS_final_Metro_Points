from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.offer_service import append_merchant_offer, load_offers
from app.recommendation_service import recommend_offers
from app.route_service import find_route, list_stations_for_api, try_refresh_or_raise
from app.schemas import MerchantOfferCreate, RecommendationRequest, RouteRequest
from app.tdx_client import TdxNotConfiguredError

app = FastAPI(
    title="捷運點減廢生活圈 API",
    description="TDX 捷運路線規劃與減廢優惠推薦",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "捷運點減廢生活圈 API is running",
        "docs": "/docs",
    }


@app.post("/api/admin/refresh-tdx")
def refresh_tdx():
    try:
        return try_refresh_or_raise()
    except TdxNotConfiguredError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"TDX 更新失敗：{e}") from e


@app.get("/api/stations")
def get_stations():
    stations = list_stations_for_api()
    if not stations:
        raise HTTPException(status_code=503, detail="尚無站點快取資料")
    return {"stations": stations, "count": len(stations)}


@app.get("/api/offers")
def get_offers():
    return {"offers": load_offers(), "count": len(load_offers())}


@app.post("/api/route")
def get_route(req: RouteRequest):
    route = find_route(req.start_station, req.end_station)
    if not route:
        raise HTTPException(status_code=404, detail="找不到路線，請確認站名")
    return {
        "line_id": route.get("line_id"),
        "line_name": route.get("line_name"),
        "transfer_required": route.get("transfer_required", False),
        "stations": route["stations"],
    }


@app.post("/api/recommendations")
def get_recommendations(req: RecommendationRequest):
    return recommend_offers(
        start_station=req.start_station,
        end_station=req.end_station,
        user_points=req.user_points,
        user_time=req.departure_time,
        stop_station=req.stop_station,
        budget=req.budget,
        max_walk_m=req.max_walk_m,
        extra_fare=req.extra_fare,
        extra_time_min=req.extra_time_min,
    )


@app.post("/api/merchant/offers")
def create_merchant_offer(body: MerchantOfferCreate):
    record = append_merchant_offer(body.model_dump())
    return {"ok": True, "offer": record}


@app.get("/api/merchant/dashboard")
def merchant_dashboard():
    return {
        "today_exposure": 320,
        "clicks": 46,
        "redemptions": 18,
        "remaining_offers": 7,
        "estimated_waste_reduced": "18 份",
        "best_station": "中山站",
        "note": "模擬數據",
    }


@app.get("/api/map-data")
def map_data(start_station: str, end_station: str):
    """地圖頁：沿線站座標 + 路徑上優惠站點。"""
    from app.offer_service import get_offers_by_route_keys
    from app.recommendation_service import recommend_offers

    route = find_route(start_station, end_station)
    if not route:
        raise HTTPException(status_code=404, detail="找不到路線")

    all_stations = {s["station_key"]: s for s in list_stations_for_api()}
    route_keys = route.get("station_keys") or []
    path_stations = [
        all_stations[k]
        for k in route_keys
        if k in all_stations
    ]

    rec = recommend_offers(
        start_station, end_station, user_points=999, user_time="18:00", top_k=20
    )

    return {
        "route": route,
        "path_stations": path_stations,
        "offer_markers": rec["recommendations"],
    }
