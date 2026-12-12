# 🧯 Fire Extinguisher

**Reminders tell you. Fire Extinguisher acts.**

An iMessage operator (Linq · Merry Shipmas "One Text Away") for deadlines you can't afford to miss.
Text it a task, a deadline and what you'd lose. It escalates **🟢 Remind → 🟡 Prep pack → 🟠 Alarm → 🔴 Veto window → 🧯 Plan B**,
and if you still miss it, it alerts the backup buddy you picked in advance (reply `STOP` to veto). It never books, pays or logs in as you.

## Talk to it
| You text | It does |
|---|---|
| `Pay electricity by 18th, ₹500 late fee` | Parses task + deadline + loss → shows the ladder → `OK` arms it |
| `done` · `snooze 10` · `stop` · `status` | Close, delay the next nudge, cancel or veto, list |
| `buddy` | Gives you a one-tap link to forward to your backup (`BUDDY <code>`) |

## Endpoints
| Path | Purpose |
|---|---|
| `GET /` | Companion page: one-tap `sms:` START button, live mirror, try-the-brain |
| `GET /api/health` | Health check (200) |
| `GET /api/turns` | Last 5 conversation turns, redacted |
| `POST /api/brain` | `{"text": "..."}` → parsed plan, dry run (nothing sent) |
| `GET /api/stats`, `GET /api/config`, `GET /u.js` | Page data + telemetry snippet |
| `POST /webhook/linq` | Linq `message.received` (Standard Webhooks `whsec_` signature, 5-min replay guard) |

## Run locally
```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env   # fill in, then export the variables
.venv/bin/uvicorn app.main:app --reload --port 8000
```
Without `LINQ_API_KEY` outgoing texts are logged (dry run). Without `ANTHROPIC_API_KEY` a deterministic parser is used.

## Deploy (Render)
1. Render → New → Blueprint → this repo (`render.yaml`, Docker, free plan).
2. Set `LINQ_API_KEY`, `LINQ_NUMBER`, `ANTHROPIC_API_KEY` (optional).
3. `LINQ_API_KEY=... python scripts/subscribe_webhook.py https://<app>.onrender.com` → put the printed `whsec_...` into `LINQ_WEBHOOK_SECRET`.
4. Free instances sleep after ~15 min idle, which pauses the scheduler: point a free uptime pinger at `/api/health` every 5–10 min (or use a paid instance).

## Stack
FastAPI · SQLite · Linq partner API v3 · Claude (`claude-opus-5-5`) for parsing, with a dateparser fallback · single-file HTML companion page.
