# 🧯 Fire Extinguisher

**Reminders tell you. Fire Extinguisher acts.**

An iMessage operator for the tasks you *can't afford* to miss. You arm a task by text or voice. It escalates from reminder to prep to alarm, and if you still miss the deadline, it runs the **Plan B you approved in advance**, giving you a short window to cancel.

- **Track:** Merry Shipmas · Linq "One Text Away" (Main) · project `linqmas`
- **Team:** Arnav + Spoorthi
- **Status:** idea locked for scoping (2026-12-12)

---

## 1. Problem

People already set reminders and still miss the things that matter:
- The reminder fires while you're in a meeting, you swipe it away, and the moment passes.
- *"I set reminders but I turn them off without thinking"* (Reddit, r/ProductivityApps).
- A to-do app's job ends at **"you missed it."** That's exactly when the damage starts: a late fee, a missed Tatkal window, an angry manager, a lost deposit.

People **won't** hand everyday tasks to an AI agent. It feels risky and out of their control.

## 2. Insight

> Delegation is acceptable when **the cost of missing is higher than the discomfort of delegating.**

So Fire Extinguisher does **nothing** for most of a task's life. It stays out of the way, escalates only as the deadline gets close, and takes over **only when you've told it what you'd lose** and **only with a fallback you approved in advance**.

## 3. How it works: the escalation ladder

| Level | When (default) | What happens |
|---|---|---|
| 🟢 **1. Remind** | T-1 day / T-2 h | Normal text reminder + a one-tap `.ics` so it's also in your calendar |
| 🟡 **2. Prep pack** | T-30 min | Does the boring work: details pre-filled, links ready, a checklist ("keep UPI open, passenger list ready") |
| 🟠 **3. Alarm** | T-2 min | 🔊 **Voice memo** nudge: *"Arnav, the Tatkal window opens in 2 minutes."* |
| 🔴 **4. Fire!** | Deadline + grace (e.g. 5 min), no "done" | **Plan B with a veto window:** *"No reply. In 5 min I'll do Plan B unless you reply STOP."* → runs it → reports back |
| 🧯 **5. Damage control** | Truly missed | Next best options: next train or bus, late-fee amount, a ready "sorry, here's the fix" message |

**How hard it escalates depends on the stated loss:**

| Loss the user states | Severity | Ladder used |
|---|---|---|
| "nothing much" | Low | 1 only |
| "₹ late fee", "boss will be annoyed" | Medium | 1 → 2 → 3 |
| "no seat", "lose deposit", "miss the deadline" | High | 1 → 2 → 3 → 4 → 5 |

Reply **`done`** at any point and the ladder stops. **`snooze 10`**, **`STOP`**, **`status`** and **`list`** also work.

## 4. Plan B: the fallback actions (v1 scope)

All of these are **legal, need no login, and are doable this week**:

| Fallback | Example | How it works |
|---|---|---|
| 🧑‍🚒 **Call in your backup** | "Arnav missed the Tatkal window. Can you book it? Train 16589, Fri, 2 passengers." | Your buddy taps START once (opt-in, avoids Error 2008). After that, Linq can text them |
| ✉️ **Send the message for you** | Leave note to your manager, "running late" email, rent-delay note to the landlord | Drafted and approved at setup. Sent from **our** address, clearly labelled *on behalf of Arnav*, with reply-to set to the user |
| 📝 **Submit a public form / webhook** | Event RSVP, a Google Form, a registration that needs no login | Pre-filled payload, approved at setup |
| 🧯 **Damage-control pack** | Tatkal missed → next trains, bus options, waitlist odds | Public search links, sent the moment the deadline passes |

### ❌ Out of scope (deliberately)
- **Auto-booking IRCTC / Tatkal.** Automated booking breaks IRCTC's terms, and the Railways Act penalizes unauthorized ticket procurement. As far as we know, Tatkal also needs **Aadhaar-OTP authentication**. *Verify the current rules.* We only **prepare and escalate**. We never book.
- **Payments, bank actions, anything behind the user's login or an OTP.** We never store passwords or card or UPI credentials.

## 5. Example conversations

### Setup (2–3 messages, under 15 s each)
```
You 🎤: Book Tatkal Bengaluru→Hubli for Friday. Opens tomorrow 10am. If I miss it I'm stuck.
Bot:  🧯 Armed: "Tatkal BLR→Hubli, Fri"  ·  Loss: no seat (HIGH)
      9:30 prep pack · 9:58 voice alarm · 10:00 go-link
      Plan B if no "done" by 10:05 → text Priya to book it. OK?
You:  ok
Bot:  ✅ Locked. Priya needs to tap this once to be your backup → [link]
```

### When it fires
```
09:30  Bot: 🟡 Prep: IRCTC link, train 16589, 2 passengers. Keep UPI open.
09:58  Bot: 🔊 [voice memo] "Arnav, Tatkal opens in 2 minutes. Get ready."
10:05  Bot: 🔴 No "done" yet. Alerting Priya in 5 min. Reply STOP to cancel.
10:10  Bot → Priya: 🧯 Arnav missed the Tatkal window for Fri BLR→Hubli. Can you try? [details]
       Bot → you:   🔥 Priya's on it. Backup: KSRTC 9:45pm, [bus link]
```

### Other everyday uses
| You arm | Loss | Plan B |
|---|---|---|
| "Submit the reimbursement claim by the 25th" | Lose ₹3,200 | Prep pack with receipts checklist → buddy (finance colleague) alert |
| "Pay electricity by 18th" | Late fee + disconnection | Escalating nudges → flatmate backup with a `upi://pay` link |
| "Reply to the client by 6pm" | Angry client | At 6:05 send the pre-approved "will reply by 10am tomorrow" holding email |
| "Apply leave before Friday's cutoff" | Leave rejected | Send the pre-approved leave email to the manager |
| "RSVP for the offsite by Wednesday" | No seat | Submit the public RSVP form |

---

## 6. Why it's different (positioning)

| | To-do / reminder apps | Typical AI agent | 🧯 Fire Extinguisher |
|---|---|---|---|
| Acts on your behalf | ❌ | ✅ always | ✅ **only when missing costs you** |
| Trust model | N/A | "trust me" | **Approve in advance + veto window** |
| After the deadline | "Overdue" badge | N/A | **Plan B + damage control** |
| Where it lives | Another app | Another app or login | **iMessage, nothing to install** |

**Pitch line for judges:** *"Everyone builds reminders. We built what happens when the reminder fails."*

---

## 7. How it meets the Linq requirements

| Linq requirement | How we meet it |
|---|---|
| Real work, not an echo bot | Parses intent and deadline, stores the ladder state, runs a scheduler, takes fallback actions, buddy opt-in |
| 2–4 messages, < 15 s | Setup = 2–3 messages. Parsing ≤ 6 s LLM timeout, reply ≤ 3.5 s for anything that doesn't need the LLM |
| Public companion page, `/` + `/api/health` = 200 | Landing page with the **START** `sms:` button above the fold + a live mirror of fires |
| `GET /api/turns`, 5 redacted turns | Names → "Buddy A", numbers, emails and amounts masked |
| `POST /api/brain` | Judges type "pay rent by 5th, late fee 500" and see the parsed ladder plan |
| Error 2008 | The user always texts first. Buddies opt in with their own START link |
| 60 s iPhone video | Arm by voice → prep → voice alarm → Plan B firing to a second phone |
| Telemetry | Client-side HMAC-SHA256 `hashed_person_id`, `channel: linq`, `/u.js` |

---

## 8. Architecture (v1)

```
iMessage ──► Linq ──webhook (whsec_ verified)──► API server
                                                  ├─ Intent parser (LLM → strict JSON: task, deadline, loss, plan B)
                                                  ├─ Ladder planner (deterministic: severity → steps + times)
                                                  ├─ Scheduler (DB-backed job runner, ~30 s tick, idempotent)
                                                  ├─ Actions: Linq send / voicememo · email send · form/webhook POST
                                                  ├─ Transcription (voice memo .m4a → text)
                                                  └─ DB (users, tasks, steps, buddies, events, redacted turns)
Companion page ◄── /  /api/health  /api/turns  /api/brain  /u.js
```

- **Starter:** https://github.com/linq-team/linq-ai (check its stack before choosing the rest).
- **Hosting:** must be **always on** (Render, Railway or Fly), because the scheduler can't sleep. Serverless cold starts would miss fires.
- **LLM:** parse only. Dates, times, severity and the ladder are **deterministic code**. The parsed date and time are always echoed back for confirmation.
- **Voice in:** Linq delivers voice memos as `.m4a` media parts → transcription.
- **Voice out:** `POST /v3/chats/{chatId}/voicememo` for the 🟠 alarm only (to save the message budget).

### Data model (sketch)
| Table | Key fields |
|---|---|
| `users` | `id`, `hashed_person_id`, `chat_id`, `tz` (default Asia/Kolkata) |
| `tasks` | `id`, `user_id`, `title`, `deadline_at`, `loss_text`, `severity`, `status` (armed / done / fired / missed / cancelled) |
| `ladder_steps` | `task_id`, `level`, `run_at`, `action`, `payload`, `status`, `ran_at` |
| `fallbacks` | `task_id`, `type` (buddy / email / webhook / damage_control), `payload`, `approved_at`, `veto_until` |
| `buddies` | `user_id`, `alias`, `chat_id`, `opted_in_at` |
| `events` | Audit trail of every message and action (feeds `/api/turns` after redaction) |

### Reliability rules
- The scheduler is **idempotent**: each step runs at most once, using `ran_at` plus a lock.
- `done` cancels all pending steps **atomically**.
- Webhook acknowledges fast (< 1 s) and does slow work asynchronously. Never 4xx/5xx, never hangs.
- Any outbound message that fails is retried, then the failure is shown to the user ("couldn't reach Priya; here's a link to send it yourself").

---

## 9. Version plan (scores on "how far did you move", 40 pts)

| Version | Target | Ships |
|---|---|---|
| **v1** | Sat 12 Dec | Text setup → parsed task + deadline echo → ladder levels 1–3 (text) → `done` / `snooze` / `STOP`. Companion page, `/api/health`, `/api/turns`, `/api/brain`. **First public URL** |
| v2 | Sun 13 Dec | 🎤 voice-memo setup + 🔊 voice-memo alarm. **Activate the Linq Sandbox** (7 days, 100 messages) |
| v3 | Mon–Tue | 🔴 **Plan B: buddy opt-in + buddy fallback** with veto window |
| v4 | Wed–Thu | Plan B: email on your behalf + public form/webhook. Damage-control pack. `.ics` for every armed task |
| v5 | Fri–Sat | Fixes from peer feedback (2/2/1), telemetry, **60 s iPhone video**, submit before **Sat 19 Dec 23:59 PT** |

## 10. Risks and mitigations

| Risk | Mitigation |
|---|---|
| **100-message Sandbox budget** (each ladder step = 1 message) | Ladder only for Medium/High. Use `.ics` alarms for Level 1. Voice memo only at Level 3. Ask Linq #help-linq early about the Production tier |
| Scheduler misses a fire | Always-on host, DB-backed jobs, catch-up on restart, alerts in our own logs |
| LLM gets a date wrong | Deterministic date parsing + **always echo back "Fri 18 Dec, 10:00 IST"** + `fix` command |
| Acting without consent | Plan B approved at setup + veto window before it runs + full audit trail |
| Personal data on `/api/turns` | Redact names, numbers, emails and amounts. Never store audio |
| Buddy never opts in | Plan B degrades to "here's a one-tap link to send it yourself" |
| Legal / terms of service (IRCTC etc.) | Never automate logins, bookings or payments. Prep, escalate and alert only |

## 11. Validate before Sun 13 Dec

Ask 5 real people (not hackathon participants):
1. What did you **miss** in the last month even though you'd set a reminder? What did it cost you?
2. Would you let a bot **text a backup person** or **send a pre-written email** for you if you missed it?
3. Which Plan B would you actually approve: buddy, email or form?

If at least 3 of the 5 name a recent costly miss and at least 2 would approve a Plan B, build it.

## 12. Score (team rubric, 100 pts)

| Pain ×4 | Users ×4 | Demo ×3 | Linq fit ×3 | Build ×3 | Voice ×2 | Growth ×1 | **Total** |
|---|---|---|---|---|---|---|---|
| 5 | 4 | 5 | 5 | 3 | 4 | 5 | **88** |

Build is the weakest score (fallback actions + a reliable scheduler). Uniqueness and the demo are the strongest. **It combines with other ideas** from `aim.md`: Focus Buddy check-ins and Third Roommate chasing can become ladder levels later.

## 13. Open questions
- [ ] Linq: can a sandbox number send to a buddy who tapped START from a **different** chat? Confirm in #help-linq.
- [ ] Linq: Production tier timing and message limits after the 7-day sandbox.
- [ ] Email sender: which provider and domain, and do we need the user's email for reply-to (personal data)?
- [ ] Transcription model for Hinglish / Kannada voice memos (Nebius Power-Up candidate?).
- [ ] Final name: "Fire Extinguisher" vs a shorter brand (e.g. "Plan B", "Backup")?
