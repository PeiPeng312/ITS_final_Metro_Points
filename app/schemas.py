from pydantic import BaseModel, Field


class RouteRequest(BaseModel):
    start_station: str = Field(..., examples=["中山站"])
    end_station: str = Field(..., examples=["台北車站"])


class RecommendationRequest(BaseModel):
    start_station: str
    end_station: str
    user_points: int = Field(..., ge=0)
    departure_time: str = Field(..., description="HH:MM，例如 18:30")


class MerchantOfferCreate(BaseModel):
    store_name: str
    station_name: str
    item_name: str
    category: str = "餐盒"
    original_price: int
    discount_price: int
    metro_points: int
    pickup_start: str
    pickup_end: str
    remaining: int = 10
    distance_m: int = 200
    expire_level: int = 3
