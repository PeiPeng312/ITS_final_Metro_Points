def get_zh_name(name_obj) -> str:
    """從 TDX 多語名稱物件取出中文站名。"""
    if isinstance(name_obj, dict):
        return (
            name_obj.get("Zh_tw")
            or name_obj.get("zh_tw")
            or name_obj.get("En")
            or ""
        )
    return str(name_obj or "")


def normalize_station_name(name: str) -> str:
    """比對用：統一臺/台、去空白；不強制加「站」字尾。"""
    if not name:
        return ""
    s = name.replace("臺", "台").strip()
    if s.endswith("站"):
        s = s[:-1]
    return s


def display_station_name(name: str) -> str:
    """顯示用：若無「站」字尾則補上。"""
    s = name.replace("臺", "台").strip()
    if s and not s.endswith("站"):
        return f"{s}站"
    return s
