# Project listing: paste into app.merryshipmas.com → My Project (`linqmas`)

## Name
Fire Extinguisher

## Tagline (short)
Reminders tell you. Fire Extinguisher acts.

## One-liner (≤ 140 chars)
An iMessage operator for deadlines you can't afford to miss: it escalates from reminder to alarm, then runs the Plan B you approved.

## Main challenge
Linq · "One Text Away"

## Power-Ups
None yet. (Shelled AI and Nebius would each need their own proof. See README "Optional".)

## Team
Arnav + Spoorthi

## Category (Linq examples)
Daily Assistant

---

## Short description (≈ 60 words)
People set reminders and still miss what matters: the alert fires during a meeting, gets swiped away, and the late fee lands anyway. Fire Extinguisher lives in iMessage. Text it a task, a deadline and what you'd lose. It escalates 🟢 Remind → 🟡 Prep pack → 🟠 Alarm → 🔴 Veto window → 🧯 Plan B, and only acts with a fallback you approved in advance.

## Long description
**The problem.** A to-do app's job ends at "you missed it", and that's exactly when the damage starts: a ₹500 late fee, a missed Tatkal window, an angry client, a lost deposit. People ignore reminders, but they also don't want an AI agent acting for them on everyday tasks.

**The insight.** Delegating feels OK when missing the deadline costs more than handing it off. So Fire Extinguisher does nothing for most of a task's life and only gets louder as the deadline gets close.

**How it works (2–3 texts, no app, no login):**
1. You text: `Pay electricity by 18th, ₹500 late fee`
2. It replies with the parsed deadline, the loss, a severity (low / medium / high) and the escalation ladder it will run. Reply `OK` to arm it.
3. It escalates: 🟢 Remind → 🟡 Prep pack (checklist, links) → 🟠 Alarm. For high-stakes tasks: 🔴 a veto window ("Plan B in 5 min unless you reply STOP") → 🧯 it alerts the backup buddy you picked in advance, plus damage-control tips.

`done`, `snooze 10`, `stop` and `status` work at any time. `buddy` gives you a one-tap link to forward to your backup, so the buddy opts in themselves (no cold outbound texts, no Error 2008).

**Trust model.** Plan B is approved in advance, there's a veto window before anything happens, and it never books, pays or logs in as you.

**Under the hood.** FastAPI webhook verified with Standard Webhooks `whsec_` (5-minute replay guard, fast ack, slow work async). Claude parses the text into strict JSON, with a deterministic dateparser fallback. Severity, the ladder and the times are deterministic code, and the parsed time is always echoed back for confirmation. An idempotent, DB-backed scheduler runs each step at most once. The `/api/turns` mirror redacts names, phone numbers, emails, UPI IDs and buddy codes. Telemetry uses a client-side HMAC-SHA256 `hashed_person_id`.

**Try it without an iPhone.** Open the companion page, type any deadline into "Brain", and you see the exact ladder it would run, as a dry run with nothing sent.

## Earlier-code disclosure (rules require it)
New work started on Sat 12 Dec 2026 during the sprint. It doesn't use code from earlier projects. Libraries are listed in `requirements.txt`.

## Tags
imessage, linq, reminders, deadlines, productivity, agent, india, bengaluru
