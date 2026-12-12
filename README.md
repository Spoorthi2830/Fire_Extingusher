# 🧯 Fire Extinguisher

> **Reminders tell you. Fire Extinguisher acts.**

An iMessage operator for the deadlines you can't afford to miss. Text it a task, a deadline and what you'd lose.
It builds an escalation plan, nags harder as the deadline gets closer, and if you still miss it, it alerts the
backup buddy you picked in advance. You can veto that at any time.

Built on the [Linq](https://linqapp.com) partner API for the Merry Shipmas *"One Text Away"* challenge.

![Fire Extinguisher companion page: home screen and the escalation ladder](docs/images/companion-desktop.png)

---

## Screens

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/images/phone-home.png" alt="Home screen with the START button"><br><b>Home</b><br><sub>One tap to text START</sub></td>
    <td align="center" width="25%"><img src="docs/images/phone-brain.png" alt="Try the brain: a task parsed into a plan"><br><b>Brain</b><br><sub>Type a task, see the plan it would make</sub></td>
    <td align="center" width="25%"><img src="docs/images/phone-ladder.png" alt="Escalation ladder at the Fire! step"><br><b>Ladder</b><br><sub>Every step of the escalation</sub></td>
    <td align="center" width="25%"><img src="docs/images/phone-fire.png" alt="Demo: Plan B veto countdown"><br><b>Demo</b><br><sub>The veto window before Plan B</sub></td>
  </tr>
</table>

---

## How it works

```
You:  Pay electricity by 18th 6pm, ₹500 late fee
🧯:   🧯 Got it: “Pay electricity”
      ⏰ Deadline: Fri 18 Dec, 6:00 PM IST
      💸 If missed: ₹500 late fee (MED)

      🟢 Thu 17 Dec, 6:00 PM: Remind
      🟡 Fri 18 Dec, 5:30 PM: Prep pack
      🟠 Fri 18 Dec, 5:58 PM: Alarm

      Reply OK to arm it (or rephrase to fix the time).
You:  ok
```

Every task climbs the same ladder. How many rungs it uses depends on how bad missing it would be:

| Level | Step | What happens |
|:---:|---|---|
| 🟢 1 | **Remind** | A heads-up, a day or two hours ahead (sooner for short deadlines) |
| 🟡 2 | **Prep pack** | What you need to get it done, about 30 minutes before |
| 🟠 3 | **Alarm** | Final warning, minutes before the deadline |
| 🔴 4 | **Veto window** | Deadline passed. Plan B starts in 5 minutes unless you reply `STOP` |
| 🧯 5 | **Plan B** | Your backup buddy is alerted, with damage-control steps |

Low-stakes tasks get a single reminder. Medium ones get levels 1–3. High-stakes ones (deposits, visas, exams,
clients, rent…) get the full ladder. The timings compress automatically for short deadlines, so a
"in 10 minutes" demo walks the whole ladder.

**It never books, pays or logs in as you.** It only sends messages.

## Meet Hydro and Blaze

Hydro is a small extinguisher robot. Blaze is the deadline: a small calm flame while there's time, a big angry one once it
passes. Together they show how urgent a task is at a glance. Both are drawn in code as SVG in
[`static/mascots.js`](static/mascots.js), with no image assets. See every pose at `/static/mascots-preview.html`.

![Hydro's moods and Blaze's levels](docs/images/mascots.png)

## Commands

| You text | It does |
|---|---|
| `Pay electricity by 18th, ₹500 late fee` | Parses task, deadline and what's at stake, then shows the plan |
| `ok` | Arms the plan |
| `done` | Closes the task and cancels the remaining steps |
| `snooze 10` | Pushes the next nudge back 10 minutes |
| `stop` | Cancels the task, or vetoes a pending Plan B |
| `status` | Lists your armed tasks |
| `buddy` | Gives you a link to forward to your backup. They text `BUDDY <code>` to link up |

## Architecture

```
 iMessage ──► Linq ──► POST /webhook/linq ──► engine.handle()
                         (signature + replay        │
                          guard, dedupe)            ├─► parser  (Claude, or dateparser fallback)
                                                    ├─► ladder  (severity + deadline → timed steps)
                                                    └─► SQLite  (tasks, steps, buddies, turns)
                                                             │
                              scheduler_loop() ──► tick() ───┘──► linq.send() ──► iMessage
```

| File | Role |
|---|---|
| [`app/main.py`](app/main.py) | FastAPI app, routes, webhook verification, starts the scheduler |
| [`app/engine.py`](app/engine.py) | Conversation handling, commands, buddy linking, the scheduler tick |
| [`app/parser.py`](app/parser.py) | Free text → task, deadline, loss, severity. Uses Claude, falls back to a deterministic parser |
| [`app/ladder.py`](app/ladder.py) | Deterministic escalation ladder |
| [`app/linq.py`](app/linq.py) | Linq partner API v3 client (dry-runs when no key is set) |
| [`app/redact.py`](app/redact.py) | Strips phone numbers, emails, UPI IDs and buddy codes from anything shown publicly |
| [`app/db.py`](app/db.py) | SQLite schema and helpers |
| [`static/index.html`](static/index.html) | Companion page: one phone on desktop, a full-screen app on mobile; Demo toggle or `?demo=1` plays the escalation |
| [`static/mascots.js`](static/mascots.js) | Hydro and Blaze mascots and their scenes |

## API

| Method & path | Purpose |
|---|---|
| `GET /` | Companion page: one-tap `sms:` START button, live mirror, try-the-brain box |
| `GET /api/health` | Health check |
| `GET /api/live` | Redacted state of the most urgent task, which drives the home-screen mascot scene |
| `GET /api/turns` | Last 5 conversation turns, redacted |
| `POST /api/brain` | `{"text": "..."}` → the parsed plan as a dry run. Nothing is sent |
| `GET /api/stats` · `GET /api/config` · `GET /u.js` | Page data and telemetry snippet |
| `POST /webhook/linq` | Linq `message.received` events (Standard Webhooks `whsec_` signature, 5-minute replay guard) |

## Run locally

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env          # fill in, then export the variables
.venv/bin/uvicorn app.main:app --reload --port 8000
```

Open <http://localhost:8000> and try the brain box, or:

```bash
curl -s localhost:8000/api/brain -H 'content-type: application/json' \
  -d '{"text":"Submit visa form by tomorrow 5pm or I lose the slot"}'
```

Both keys are optional for local work. Without `LINQ_API_KEY`, outgoing texts are logged instead of sent.
Without `ANTHROPIC_API_KEY`, the deterministic parser is used.

### Environment

| Variable | Required | Purpose |
|---|:---:|---|
| `LINQ_API_KEY` | for real texts | Linq partner API v3 bearer token |
| `LINQ_WEBHOOK_SECRET` | for real texts | `whsec_...` secret used to verify webhooks |
| `LINQ_NUMBER` | for real texts | Your Linq number in E.164, shown on the page and in the START button |
| `ANTHROPIC_API_KEY` | no | Enables Claude parsing |
| `MS_TELEMETRY_KEY` | no | Merry Shipmas user counter |
| `HASH_SECRET` | yes | HMAC secret for hashed person IDs |
| `DB_PATH` | no | SQLite path, default `data/fire.db` |

## Deploy to Render

1. Render → **New → Blueprint** → pick this repo. It uses [`render.yaml`](render.yaml) (Docker, free plan).
2. Set `LINQ_API_KEY`, `LINQ_NUMBER` and, optionally, `ANTHROPIC_API_KEY`.
3. Subscribe the webhook and copy the printed `whsec_...` into `LINQ_WEBHOOK_SECRET`:
   ```bash
   LINQ_API_KEY=... python scripts/subscribe_webhook.py https://<your-app>.onrender.com
   ```
4. Free instances sleep after about 15 idle minutes, which pauses the scheduler. Point a free uptime pinger at
   `/api/health` every 5–10 minutes, or use a paid instance.

## Privacy

- Webhooks are signature-checked, replay-guarded and de-duplicated.
- Anything shown on the public page goes through the redactor first.
- The user counter stores only an HMAC hash of the sender, never the phone number.
- Plan B only ever messages the buddy you chose, and you can veto it with `STOP`.

## Stack

FastAPI · SQLite · Linq partner API v3 · Claude for parsing, with a `dateparser` fallback · Docker on Render · a
single-file HTML companion page.
