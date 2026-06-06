"""從 TDX 下載捷運站點與路線快取。"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.route_service import refresh_tdx_cache  # noqa: E402
from app.tdx_client import TdxNotConfiguredError  # noqa: E402


def main() -> None:
    try:
        result = refresh_tdx_cache()
        print("TDX 快取更新成功：", result)
    except TdxNotConfiguredError as e:
        print("錯誤：", e)
        sys.exit(1)
    except Exception as e:
        print("TDX 請求失敗：", e)
        sys.exit(2)


if __name__ == "__main__":
    main()
