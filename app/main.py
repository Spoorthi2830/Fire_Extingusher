"""Fire Extinguisher: FastAPI app (Linq webhook + companion page API + scheduler)."""
import asyncio
import hashlib
import hmac
import json
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

import httpx
from fastapi import BackgroundTasks, FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse, PlainTextResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from . import db, engine, linq

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")
log = logging.getLogger("main")
STATIC = Path(__file__).resolve().parent.parent / "static"


@asynccontextmanager
async def lifespan(_: FastAPI):
    db.init()
    task = asyncio.create_task(engine.scheduler_loop())
    yield
    task.cancel()


app = FastAPI(title="Fire Extinguisher", lifespan=lifespan)


# ---------- public page + required judge endpoints ----------

@app.get("/", include_in_schema=False)
async def index():
    f = STATIC / "index.html"
    if f.exists():
        return FileResponse(f)
    return PlainTextResponse("🧯 Fire Extinguisher: reminders that act. Text START to arm your first task.")


@app.get("/health")
@app.get("/api/health")
async def health():
    return {"ok": True, "service": "fire-extinguisher", "linq": linq.enabled()}


@app.get("/api/config")
async def config():
    n = engine.number()
    return {"linq_number": n, "sms_link": f"sms:{n}?&body=START" if n else ""}


@app.get("/api/turns")
async def turns():
    return {"turns": engine.turns(5)}


@app.get("/api/stats")
async def stats():
    return engine.stats()


@app.get("/api/live")
async def live():
    return engine.live()


class BrainIn(BaseModel):
    text: str = ""


@app.post("/api/brain")
async def brain(body: BrainIn):
    try:
        return await engine.brain(body.text[:1000])
    except Exception:
        log.exception("brain failed")
        return {"reply": "🧯 Something went wrong parsing that. Try rephrasing with a clear deadline.", "plan": None}


@app.get("/u.js", include_in_schema=False)
async def ujs():
    # Paste the Merry Shipmas /u.js snippet into the MS_UJS env var (from /ms/build -> Connect your app).
    return Response(os.getenv("MS_UJS", "/* Merry Shipmas telemetry snippet not configured */"), media_type="application/javascript")


# ---------- Linq webhook ----------

async def _telemetry(sender: str) -> None:
    """Hashed user counter: raw phone numbers never leave this server."""
    if not sender:
        return
    hashed = "u_" + hmac.new(os.getenv("HASH_SECRET", "dev").encode(), sender.encode(), hashlib.sha256).hexdigest()[:24]
    with db.conn() as c:
        new = c.execute("INSERT OR IGNORE INTO users(hashed_id, first_seen) VALUES(?,?)", (hashed, db.iso(db.now_utc()))).rowcount
    key = os.getenv("MS_TELEMETRY_KEY")
    if not (new and key):
        return
    try:
        async with httpx.AsyncClient(timeout=5) as c:
            await c.post(
                "https://app.merryshipmas.com/api/v1/public/users",
                headers={"Authorization": f"Bearer {key}"},
                json={"hashed_person_id": hashed, "channel": "linq"},
            )
    except Exception as e:
        log.warning("telemetry failed: %s", e)


async def _process(msg: dict) -> None:
    try:
        await _telemetry(msg["sender"])
        await engine.handle(msg["chat_id"], msg["text"], msg["has_audio"])
    except Exception:
        log.exception("handle failed")


@app.post("/webhook/linq")
async def linq_webhook(request: Request, background: BackgroundTasks):
    raw = await request.body()
    headers = {k.lower(): v for k, v in request.headers.items()}
    if not linq.verify(headers, raw):
        return JSONResponse({"ok": False, "error": "bad signature"}, status_code=401)
    try:
        payload = json.loads(raw or b"{}")
    except ValueError:
        return {"ok": True, "ignored": "not json"}
    event_id = payload.get("event_id") or headers.get("webhook-id")
    if event_id:
        with db.conn() as c:
            if c.execute("INSERT OR IGNORE INTO seen_events(event_id, at) VALUES(?,?)", (event_id, db.iso(db.now_utc()))).rowcount == 0:
                return {"ok": True, "duplicate": True}
    msg = linq.extract(payload)
    if msg:
        background.add_task(_process, msg)  # ack fast (<1s); Linq times out at 10s
    return {"ok": True}


if STATIC.exists():
    app.mount("/static", StaticFiles(directory=STATIC), name="static")
