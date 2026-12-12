"""Linq partner API v3: send messages + verify Standard Webhooks signatures."""
import base64
import hashlib
import hmac
import logging
import os
import time

import httpx

log = logging.getLogger("linq")

BASE = "https://api.linqapp.com/api/partner/v3"
REPLAY_WINDOW_S = 300


def _key() -> str:
    return os.getenv("LINQ_API_KEY") or os.getenv("LINQ_API_V3_API_KEY") or ""


def enabled() -> bool:
    return bool(_key())


async def send_text(chat_id: str, text: str) -> bool:
    """Send a text into an existing chat. Never raises; returns success."""
    if not enabled():
        log.info("[dry-run] -> %s: %s", chat_id, text.replace("\n", " | "))
        return True
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            r = await client.post(
                f"{BASE}/chats/{chat_id}/messages",
                headers={"Authorization": f"Bearer {_key()}"},
                json={"message": {"parts": [{"type": "text", "value": text}]}},
            )
        if r.status_code >= 300:
            log.warning("linq send failed %s: %s", r.status_code, r.text[:300])
            return False
        return True
    except Exception as e:  # network errors must never crash the webhook / scheduler
        log.warning("linq send error: %s", e)
        return False


def verify(headers: dict, raw_body: bytes) -> bool:
    """Standard Webhooks: base64(HMAC-SHA256(key, f"{id}.{ts}.{body}")), key = b64decode(secret minus 'whsec_')."""
    secret = os.getenv("LINQ_WEBHOOK_SECRET", "")
    if not secret:
        log.warning("LINQ_WEBHOOK_SECRET not set: skipping signature check")
        return True
    msg_id = headers.get("webhook-id", "")
    ts = headers.get("webhook-timestamp", "")
    sig_header = headers.get("webhook-signature", "")
    if not (msg_id and ts and sig_header):
        return False
    try:
        if abs(time.time() - int(ts)) > REPLAY_WINDOW_S:
            return False
    except ValueError:
        return False
    key = base64.b64decode(secret.split("_", 1)[1] if secret.startswith("whsec_") else secret)
    signed = f"{msg_id}.{ts}.".encode() + raw_body
    expected = base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest()).decode()
    for part in sig_header.split():
        _, _, sig = part.partition(",")
        if sig and hmac.compare_digest(sig, expected):
            return True
    return False


def extract(payload: dict) -> dict | None:
    """Normalize message.received (2026-02-03 and legacy 2025-01-01) into {chat_id, sender, text, has_audio}."""
    if payload.get("event_type") not in (None, "message.received"):
        return None
    data = payload.get("data") or {}
    if "chat" in data:  # 2026-02-03
        chat_id = (data.get("chat") or {}).get("id")
        sender = (data.get("sender_handle") or {}).get("handle", "")
        is_me = (data.get("sender_handle") or {}).get("is_me", False) or data.get("direction") == "outbound"
        parts = data.get("parts") or []
    else:  # legacy
        chat_id = data.get("chat_id")
        sender = data.get("from", "")
        is_me = data.get("is_from_me", False)
        parts = (data.get("message") or {}).get("parts") or []
    if not chat_id or is_me:
        return None
    text = " ".join(p.get("value", "") for p in parts if p.get("type") == "text").strip()
    has_audio = any(p.get("type") == "media" and str(p.get("mime_type", "")).startswith("audio") for p in parts)
    return {"chat_id": chat_id, "sender": sender, "text": text, "has_audio": has_audio}
