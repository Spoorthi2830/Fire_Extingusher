# 🧯 Fire Extinguisher: submission kit (Merry Shipmas · Linq "One Text Away" · project `linqmas`)

**Submit closes:** Sun 20 Dec, **1:29 PM IST** (= Sat 19 Dec 23:59 PT = 07:59 UTC). **Never submitted by Claude: you press Submit.**
**Bengaluru Day demo:** today (Sat 12 Dec), judging 4:00 PM, finalist demos 5:00 PM (90 s, live link, no slides).

## What's in this folder
| File | Use it for |
|---|---|
| [01_project_listing.md](01_project_listing.md) | Name, tagline, short + long description, disclosure: paste into My Project |
| [02_links_and_endpoints.md](02_links_and_endpoints.md) | Live URL, Linq number, repo, video link + post-deploy self-check |
| [03_iphone_video_60s.md](03_iphone_video_60s.md) | Shot list + voiceover for the required 60s iPhone recording |
| [04_judge_quickstart.md](04_judge_quickstart.md) | "How to test" text for judges + real `/api/brain` output |
| [05_versions_changelog.md](05_versions_changelog.md) | Versions shipped (the 40-pt criterion) |
| [06_feedback_221.md](06_feedback_221.md) | 2/2/1 gate tracker + note templates |
| [07_show_your_v1_post.md](07_show_your_v1_post.md) | #show-your-v1 post, outside-user invite, People's Choice ask |
| [08_finalist_demo_90s.md](08_finalist_demo_90s.md) | Today's 90-second live demo script |
| `assets/` | Screenshots / video to attach |

## Official submission checklist (from the Linq brief) and its status
| # | Requirement | Status |
|---|---|---|
| 1 | Page opens without sign-in; `/` and `/api/health` = 200 over **HTTPS** | 🟡 Works locally (both 200 on 12 Dec). ☐ Deploy to Render for HTTPS |
| 2 | Linq number saved in Merry Shipmas + one-tap `sms:…&body=START` button | 🟡 Button code is in place, but shows "Number coming soon" until `LINQ_NUMBER` is set. ☐ Get number, ☐ save it in app |
| 3 | 60s screen recording from a **real iPhone** | ☐ See 03 |
| 4 | 5 redacted live turns at `GET /api/turns` + `POST /api/brain` | 🟡 Both endpoints work locally (turns empty until real texts). ☐ Verify redaction on live data |
| 5 | Linq user counter in Dashboard: HMAC-SHA256 `hashed_person_id`, `channel: linq`, `/u.js` on page | 🟡 Code is in place (`app/main.py` `_telemetry`, `/u.js`). ☐ Set `MS_TELEMETRY_KEY` + `MS_UJS` from `/ms/build` |
| 6 | 2/2/1: ≥1 version, give 2, receive 2, 1 feedback-driven change | ☐ See 06 |

## Other things that score or can disqualify
- ☐ **Commit + deploy the current uncommitted UI work** (mascots redesign) and log it as v1.1. More versions = more of the 40 pts.
- ☐ **Activate the Linq 7-day Sandbox on Sun 13 Dec** so it's still live at close (100-message budget).
- ☐ **Outside users** (20 pts): send the invite in 07 to people outside the event.
- ☐ Webhook never 4xx/5xx or hangs; `whsec_` replay guard is on (implemented, ☐ verify live).
- ☐ Uptime pinger on `/api/health` (free Render sleeps, which stops the scheduler).
- ☐ Pick your **community** in the app before Sat 19 Dec 23:59 PT (Community Cup).
- ☐ Check in at the Bengaluru hub (Local Winner $200 is for checked-in projects).
- Optional: Power-Ups. **Shelled AI** needs build proof + a private 3-line feedback note. **Nebius** needs the model running on open models (e.g. for voice transcription in v2).

## Assets
- `assets/companion-desktop-PREDEPLOY.png`: companion page from a local run. **Retake after deploy**: it currently shows "Number coming soon" instead of the START button.
- ☐ Mobile screenshot: take it on a real iPhone after deploy (headless Chrome cut off the mobile layout).
- ☐ iPhone demo video.
- Note: `design/ui.png` is a third-party inspiration mockup ("Foku"). Don't attach it.
