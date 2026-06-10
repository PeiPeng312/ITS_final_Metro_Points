import json
from collections import defaultdict, deque
from pathlib import Path
from typing import Any

from app.config import DATA_DIR
from app.tdx_client import TdxNotConfiguredError, tdx_get
from app.utils import display_station_name, get_zh_name, normalize_station_name

STATIONS_CACHE = DATA_DIR / "stations_cache.json"
LINE_STATIONS_CACHE = DATA_DIR / "line_stations_cache.json"
STATIONS_DEMO = DATA_DIR / "stations_demo.json"
LINE_STATIONS_DEMO = DATA_DIR / "line_stations_demo.json"


def refresh_tdx_cache() -> dict[str, int]:
    """從 TDX 抓取站點與路線站序並寫入 JSON 快取。"""
    stations = tdx_get("/Rail/Metro/Station/TRTC", {"$format": "JSON"})
    line_stations = tdx_get("/Rail/Metro/StationOfLine/TRTC", {"$format": "JSON"})

    STATIONS_CACHE.write_text(
        json.dumps(stations, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    LINE_STATIONS_CACHE.write_text(
        json.dumps(line_stations, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    flat_lines = flatten_line_stations(line_stations)

    return {
        "stations_count": len(stations),
        "line_stations_count": len(line_stations),
        "line_station_rows": len(flat_lines),
        "source": "tdx",
    }


def flatten_line_stations(raw: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """
    TDX StationOfLine 回傳各路線 + Stations 陣列；
    轉成每站一筆，供路線判斷使用。
    """
    if not raw:
        return []

    if "Stations" not in raw[0]:
        return raw

    flat: list[dict[str, Any]] = []
    for line in raw:
        line_id = line.get("LineID") or line.get("LineNo")
        line_name = line.get("LineName") or {"Zh_tw": line_id}
        for st in line.get("Stations", []):
            flat.append(
                {
                    "LineID": line_id,
                    "LineName": line_name,
                    "StationID": st.get("StationID"),
                    "StationName": st.get("StationName"),
                    "Sequence": st.get("Sequence"),
                }
            )
    return flat


def load_stations() -> list[dict[str, Any]]:
    if STATIONS_CACHE.exists():
        return json.loads(STATIONS_CACHE.read_text(encoding="utf-8"))
    if STATIONS_DEMO.exists():
        return json.loads(STATIONS_DEMO.read_text(encoding="utf-8"))
    return []


def load_line_stations() -> list[dict[str, Any]]:
    raw: list[dict[str, Any]] = []
    if LINE_STATIONS_CACHE.exists():
        raw = json.loads(LINE_STATIONS_CACHE.read_text(encoding="utf-8"))
    elif LINE_STATIONS_DEMO.exists():
        raw = json.loads(LINE_STATIONS_DEMO.read_text(encoding="utf-8"))
    return flatten_line_stations(raw)


def _sequence_value(item: dict) -> int:
    seq = (
        item.get("Sequence")
        or item.get("StationSequence")
        or item.get("StationOrder")
    )
    try:
        return int(seq)
    except (TypeError, ValueError):
        return 9999


def _group_lines_by_id() -> dict[str, dict]:
    line_stations = load_line_stations()
    lines: dict[str, dict] = {}

    for item in line_stations:
        line_id = item.get("LineID") or "unknown"
        line_name = get_zh_name(item.get("LineName", {}))
        station_name = normalize_station_name(
            get_zh_name(item.get("StationName", {}))
        )

        if line_id not in lines:
            lines[line_id] = {
                "line_id": line_id,
                "line_name": line_name,
                "stations": [],
            }

        lines[line_id]["stations"].append(
            {
                "station_name": station_name,
                "display_name": display_station_name(station_name),
                "sequence": _sequence_value(item),
            }
        )

    for line in lines.values():
        line["stations"] = sorted(line["stations"], key=lambda x: x["sequence"])

    return lines


def find_same_line_route(start_name: str, end_name: str) -> dict | None:
    """起訖站在同一營運路線區段內時，回傳沿線站（含起訖）。"""
    start_key = normalize_station_name(start_name)
    end_key = normalize_station_name(end_name)

    for line in _group_lines_by_id().values():
        names = [s["station_name"] for s in line["stations"]]
        if start_key not in names or end_key not in names:
            continue

        start_idx = names.index(start_key)
        end_idx = names.index(end_key)

        if start_idx <= end_idx:
            segment = line["stations"][start_idx : end_idx + 1]
        else:
            segment = list(reversed(line["stations"][end_idx : start_idx + 1]))

        return {
            "line_id": line["line_id"],
            "line_name": line["line_name"],
            "transfer_required": False,
            "stations": [s["display_name"] for s in segment],
            "station_keys": [s["station_name"] for s in segment],
        }

    return None


def build_metro_graph() -> tuple[dict[str, list[str]], dict[str, list[str]]]:
    """建圖：同線相鄰站相連；同名站（轉乘）互相連線。"""
    graph: dict[str, list[str]] = defaultdict(list)
    lines_raw: dict[str, list[dict]] = defaultdict(list)

    for item in load_line_stations():
        line_id = item.get("LineID") or "unknown"
        station_name = normalize_station_name(
            get_zh_name(item.get("StationName", {}))
        )
        node_id = f"{line_id}:{station_name}"
        lines_raw[line_id].append(
            {
                "node_id": node_id,
                "station_name": station_name,
                "sequence": _sequence_value(item),
            }
        )

    for line_id, stations in lines_raw.items():
        stations = sorted(stations, key=lambda x: x["sequence"])
        for i in range(len(stations) - 1):
            a, b = stations[i]["node_id"], stations[i + 1]["node_id"]
            graph[a].append(b)
            graph[b].append(a)

    station_to_nodes: dict[str, list[str]] = defaultdict(list)
    for stations in lines_raw.values():
        for s in stations:
            station_to_nodes[s["station_name"]].append(s["node_id"])

    for nodes in station_to_nodes.values():
        if len(nodes) > 1:
            for i in range(len(nodes)):
                for j in range(i + 1, len(nodes)):
                    graph[nodes[i]].append(nodes[j])
                    graph[nodes[j]].append(nodes[i])

    return graph, station_to_nodes


def find_route_by_bfs(start_name: str, end_name: str) -> dict | None:
    """BFS 最短路徑（支援轉乘）；回傳沿線站名（去重連續同名）。"""
    start_key = normalize_station_name(start_name)
    end_key = normalize_station_name(end_name)

    graph, station_to_nodes = build_metro_graph()
    start_nodes = station_to_nodes.get(start_key, [])
    end_nodes = set(station_to_nodes.get(end_key, []))

    if not start_nodes or not end_nodes:
        return None

    queue = deque()
    visited: set[str] = set()
    parent: dict[str, str | None] = {}

    for node in start_nodes:
        queue.append(node)
        visited.add(node)
        parent[node] = None

    found: str | None = None
    while queue:
        current = queue.popleft()
        if current in end_nodes:
            found = current
            break
        for nxt in graph[current]:
            if nxt not in visited:
                visited.add(nxt)
                parent[nxt] = current
                queue.append(nxt)

    if not found:
        return None

    path_nodes: list[str] = []
    cur: str | None = found
    while cur is not None:
        path_nodes.append(cur)
        cur = parent[cur]
    path_nodes.reverse()

    station_names: list[str] = []
    station_keys: list[str] = []
    for node in path_nodes:
        key = node.split(":", 1)[1]
        if not station_keys or station_keys[-1] != key:
            station_keys.append(key)
            station_names.append(display_station_name(key))

    transfer_required = len({n.split(":", 1)[0] for n in path_nodes}) > 1

    return {
        "line_id": None,
        "line_name": "多線轉乘" if transfer_required else None,
        "transfer_required": transfer_required,
        "stations": station_names,
        "station_keys": station_keys,
        "node_path": path_nodes,
    }


def find_route(start_name: str, end_name: str) -> dict | None:
    """先嘗試同線段，失敗則 BFS（需有路線站序快取）。"""
    if normalize_station_name(start_name) == normalize_station_name(end_name):
        name = display_station_name(start_name)
        return {
            "line_id": None,
            "line_name": "同站",
            "transfer_required": False,
            "stations": [name],
            "station_keys": [normalize_station_name(start_name)],
        }

    same_line = find_same_line_route(start_name, end_name)
    if same_line:
        return same_line

    if not load_line_stations():
        return None

    return find_route_by_bfs(start_name, end_name)


def list_stations_for_api() -> list[dict]:
    """給 /api/stations 使用的簡化站點列表，並附上所屬捷運線資訊。"""
    stations = load_stations()

    line_order = ["BR", "R", "G", "O", "BL", "Y"]

    def line_sort_key(line: dict) -> tuple[int, int]:
        line_id = line.get("line_id")
        order = line_order.index(line_id) if line_id in line_order else 99
        return (order, int(line.get("sequence", 9999)))

    lines_by_station: dict[str, list[dict]] = defaultdict(list)

    for item in load_line_stations():
        raw_station_name = get_zh_name(item.get("StationName", {}))
        station_key = normalize_station_name(raw_station_name)

        if not station_key:
            continue

        line_id = item.get("LineID") or item.get("LineNo") or "unknown"
        line_name = get_zh_name(item.get("LineName", {})) or line_id
        sequence = _sequence_value(item)

        already_exists = any(
            line["line_id"] == line_id for line in lines_by_station[station_key]
        )

        if not already_exists:
            lines_by_station[station_key].append(
                {
                    "line_id": line_id,
                    "line_name": line_name,
                    "sequence": sequence,
                }
            )

    for station_lines in lines_by_station.values():
        station_lines.sort(key=line_sort_key)

    result = []
    seen: set[str] = set()

    for s in stations:
        raw_name = get_zh_name(s.get("StationName", {}))
        key = normalize_station_name(raw_name)

        if not key or key in seen:
            continue

        seen.add(key)

        pos = s.get("StationPosition") or {}
        loc = pos.get("StationPosition") or pos
        lat = loc.get("PositionLat") if isinstance(loc, dict) else None
        lon = loc.get("PositionLon") if isinstance(loc, dict) else None

        station_lines = lines_by_station.get(key, [])

        result.append(
            {
                "station_id": s.get("StationID"),
                "station_name": display_station_name(raw_name),
                "station_key": key,
                "lat": lat,
                "lon": lon,
                "lines": station_lines,
                "line_ids": [line["line_id"] for line in station_lines],
                "line_names": [line["line_name"] for line in station_lines],
            }
        )

    result.sort(key=lambda x: x["station_name"])
    return result


def try_refresh_or_raise() -> dict:
    """需要 TDX 憑證時更新快取；無憑證則拋出說明。"""
    try:
        return refresh_tdx_cache()
    except TdxNotConfiguredError:
        raise
