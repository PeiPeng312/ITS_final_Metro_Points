import time
from typing import Any

import requests

from app.config import TDX_CLIENT_ID, TDX_CLIENT_SECRET

# Windows 常見 SSL 憑證錯誤：優先用系統憑證庫，其次用 certifi
def _requests_verify():
    try:
        import truststore

        truststore.inject_into_ssl()
        return True
    except ImportError:
        pass
    try:
        import certifi

        return certifi.where()
    except ImportError:
        return True


_VERIFY = _requests_verify()

TOKEN_URL = (
    "https://tdx.transportdata.tw/auth/realms/TDXConnect/"
    "protocol/openid-connect/token"
)
BASE_URL = "https://tdx.transportdata.tw/api/basic/v2"

_token_cache: dict[str, Any] = {
    "access_token": None,
    "expires_at": 0.0,
}


class TdxNotConfiguredError(RuntimeError):
    """未設定 TDX_CLIENT_ID / TDX_CLIENT_SECRET。"""


def _ensure_credentials() -> None:
    if not TDX_CLIENT_ID or not TDX_CLIENT_SECRET:
        raise TdxNotConfiguredError("未設定 TDX 憑證")


def get_access_token() -> str:
    """取得 TDX Access Token（含記憶體快取，提前 5 分鐘過期）。"""
    _ensure_credentials()
    now = time.time()

    if _token_cache["access_token"] and now < _token_cache["expires_at"]:
        return _token_cache["access_token"]

    data = {
        "grant_type": "client_credentials",
        "client_id": TDX_CLIENT_ID,
        "client_secret": TDX_CLIENT_SECRET,
    }
    response = requests.post(
        TOKEN_URL,
        headers={"content-type": "application/x-www-form-urlencoded"},
        data=data,
        timeout=15,
        verify=_VERIFY,
    )
    response.raise_for_status()

    result = response.json()
    access_token = result["access_token"]
    expires_in = int(result.get("expires_in", 86400))

    _token_cache["access_token"] = access_token
    _token_cache["expires_at"] = now + expires_in - 300

    return access_token


def tdx_get(path: str, params: dict | None = None) -> list | dict:
    """統一呼叫 TDX API；path 例如 /Rail/Metro/Station/TRTC。"""
    token = get_access_token()
    headers = {
        "authorization": f"Bearer {token}",
        "accept": "application/json",
        "Accept-Encoding": "gzip",
    }
    url = f"{BASE_URL}{path}"
    response = requests.get(
        url, headers=headers, params=params, timeout=30, verify=_VERIFY
    )

    if response.status_code == 401:
        _token_cache["access_token"] = None
        headers["authorization"] = f"Bearer {get_access_token()}"
        response = requests.get(
            url, headers=headers, params=params, timeout=30, verify=_VERIFY
        )

    response.raise_for_status()
    return response.json()
