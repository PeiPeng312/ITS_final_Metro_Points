from datetime import datetime, time
from typing import Any

from app.offer_service import get_offers_by_route_keys, load_offers
from app.route_service import find_route
from app.utils import normalize_station_name


def parse_hhmm(value: str) -> time:
    return datetime.strptime(value.strip(), "%H:%M").time()


def is_time_in_range(user_time: str, start: str, end: str) -> bool:
    t = parse_hhmm(user_time)
    s = parse_hhmm(str(start))
    e = parse_hhmm(str(end))
    return s <= t <= e


def calc_offer_score(
    offer: dict,
    route_keys: list[str],
    user_points: int,
    user_time: str,
    stop_station_key: str | None = None,
) -> tuple[int, list[str]]:
    score = 0
    reasons: list[str] = []

    station_key = normalize_station_name(str(offer.get("station_name", "")))
    points_needed = int(offer.get("metro_points", offer.get("required_points", 0)))

    if route_keys and station_key == route_keys[-1]:
        score += 40
        reasons.append("位於目的站附近")
    elif route_keys and station_key == route_keys[0]:
        score += 30
        reasons.append("位於起點站附近")
    elif stop_station_key and station_key == stop_station_key:
        score += 35
        reasons.append("位於中途停靠站附近")
    elif station_key in route_keys:
        score += 25
        reasons.append("位於沿線站點")
    else:
        score -= 100
        reasons.append("不在沿線路徑上")

    if user_points >= points_needed:
        score += 20
        reasons.append("捷運點足夠折抵")
    else:
        score -= 20
        reasons.append("捷運點不足")

    if is_time_in_range(user_time, offer["pickup_start"], offer["pickup_end"]):
        score += 20
        reasons.append("領取時間符合")
    else:
        score -= 10
        reasons.append("領取時間可能不符合")

    distance = int(offer.get("distance_m", 999))
    if distance <= 200:
        score += 15
        reasons.append("距離捷運站 200 公尺內")
    elif distance <= 500:
        score += 10
        reasons.append("距離捷運站步行可達")
    else:
        score += 3

    remaining = int(offer.get("remaining", 0))
    if remaining <= 3:
        score += 15
        reasons.append("剩餘數量少，建議優先領取")
    elif remaining <= 6:
        score += 10
        reasons.append("剩餘名額有限")

    expire_level = int(offer.get("expire_level", offer.get("urgent_level", 0)))
    score += expire_level * 3
    if expire_level >= 4:
        reasons.append("商品即將出清")

    return score, reasons


def recommend_offers(
    start_station: str,
    end_station: str,
    user_points: int,
    user_time: str,
    top_k: int = 10,
    stop_station: str | None = None,
    budget: int | None = None,
    max_walk_m: int | None = None,
    extra_fare: int | None = None,
    extra_time_min: int | None = None,
) -> dict[str, Any]:
    route = find_route(start_station, end_station)

    if route is None:
        return {
            "route": None,
            "recommendations": [],
            "message": "找不到路線，請確認站名",
        }

    route_keys = route.get("station_keys") or [
        normalize_station_name(s) for s in route["stations"]
    ]
    stop_station_key = normalize_station_name(stop_station) if stop_station else None
    candidates = get_offers_by_route_keys(route_keys)

    # 依篩選條件排除不符合的優惠
    if budget is not None:
        candidates = [o for o in candidates if int(o.get("discount_price", 0)) <= budget]
    if max_walk_m is not None:
        candidates = [o for o in candidates if int(o.get("distance_m", 0)) <= max_walk_m]

    results = []
    for offer in candidates:
        score, reasons = calc_offer_score(
            offer=offer,
            route_keys=route_keys,
            user_points=user_points,
            user_time=user_time,
            stop_station_key=stop_station_key,
        )
        item = dict(offer)
        item["score"] = score
        item["reasons"] = reasons
        results.append(item)

    results.sort(key=lambda x: x["score"], reverse=True)
    positive = [r for r in results if r["score"] > 0]
    recommendations = (positive or results)[:top_k]

    applied_filters = []
    if budget is not None:
        applied_filters.append(f"預算 ≤ NT${budget}")
    if max_walk_m is not None:
        applied_filters.append(f"步行 ≤ {max_walk_m}m")

    return {
        "route": {
            "line_id": route.get("line_id"),
            "line_name": route.get("line_name"),
            "transfer_required": route.get("transfer_required", False),
            "stations": route["stations"],
        },
        "recommendations": recommendations,
        "applied_filters": applied_filters,
        "message": None,
    }
