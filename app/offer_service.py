import json
from pathlib import Path
from typing import Any

import pandas as pd

from app.config import DATA_DIR
from app.utils import normalize_station_name

OFFERS_FILE = DATA_DIR / "offers_seed.csv"
MERCHANT_OFFERS_FILE = DATA_DIR / "merchant_offers.json"


def _load_csv_offers() -> list[dict[str, Any]]:
    if not OFFERS_FILE.exists():
        return []
    df = pd.read_csv(OFFERS_FILE)
    records = df.to_dict(orient="records")
    for r in records:
        if "required_points" in r and "metro_points" not in r:
            r["metro_points"] = r["required_points"]
        r["source"] = "seed"
    return records


def _load_merchant_offers() -> list[dict[str, Any]]:
    if not MERCHANT_OFFERS_FILE.exists():
        return []
    records = json.loads(MERCHANT_OFFERS_FILE.read_text(encoding="utf-8"))
    for r in records:
        r["source"] = "merchant"
    return records


def load_offers() -> list[dict[str, Any]]:
    """CSV 種子資料 + 商家上架 JSON 合併回傳。"""
    return _load_csv_offers() + _load_merchant_offers()


def _station_match(offer_station: str, route_keys: set[str]) -> bool:
    return normalize_station_name(offer_station) in route_keys


def get_offers_by_route_keys(route_keys: list[str]) -> list[dict]:
    key_set = set(route_keys)
    return [
        offer
        for offer in load_offers()
        if _station_match(str(offer.get("station_name", "")), key_set)
    ]


def append_merchant_offer(payload: dict) -> dict:
    """商家上架：寫入 JSON 檔。"""
    import json

    offers = []
    if MERCHANT_OFFERS_FILE.exists():
        offers = json.loads(MERCHANT_OFFERS_FILE.read_text(encoding="utf-8"))

    new_id = max([int(o.get("id", 0)) for o in offers] + [100]) + 1
    record = {"id": new_id, **payload}
    offers.append(record)
    MERCHANT_OFFERS_FILE.write_text(
        json.dumps(offers, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return record
