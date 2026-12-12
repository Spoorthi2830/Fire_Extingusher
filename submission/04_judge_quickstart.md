# "How to test": paste into the submission / tester-notes field

**On an iPhone (30 s):**
1. Open <COMPANION_URL> and tap **Text START**.
2. Send: `Pay electricity by 18th, ₹500 late fee`
3. You'll see the deadline, the loss and the escalation ladder. Reply `OK` to arm it, then try `status`, `snooze 10` or `done`.

**No iPhone? (desktop / Android):**
- Open the **Brain** tab on <COMPANION_URL> and type any deadline. You'll see the exact plan it would run (dry run, nothing sent).
- Live redacted mirror of the last 5 turns: <COMPANION_URL>/api/turns

**Things to try:**
- `Book Tatkal Bengaluru to Hubli, opens tomorrow 10am, if I miss it I'm stuck with no seat` → HIGH: full 5-step ladder with veto window + Plan B
- `Reply to the client by 6pm or they'll be angry` → HIGH
- `Pay electricity by 18th, ₹500 late fee` → MEDIUM: Remind → Prep → Alarm
- `buddy` → a one-tap link to forward to your backup person

---

## Real `/api/brain` output (captured locally 12 Dec 2026, deterministic parser, no LLM key)

Input: `Pay electricity by 18th, ₹500 late fee`
```
🧯 Got it: "Pay electricity"
⏰ Deadline: Fri 18 Dec, 6:00 PM IST
💸 If missed: ₹500 late fee (MED)

🟢 Thu 17 Dec, 6:00 PM: Remind
🟡 Fri 18 Dec, 5:30 PM: Prep pack
🟠 Fri 18 Dec, 5:58 PM: Alarm

Reply OK to arm it (or rephrase to fix the time).
```

Input: `Book Tatkal Bengaluru to Hubli, opens tomorrow 10am, if I miss it I'm stuck with no seat`
```
🧯 Got it: "Book Tatkal Bengaluru to Hubli"
⏰ Deadline: tomorrow, 10:00 AM IST
💸 If missed: I'm stuck with no seat (HIGH)

🟢 tomorrow, 8:00 AM: Remind
🟡 tomorrow, 9:30 AM: Prep pack
🟠 tomorrow, 9:58 AM: Alarm
🔴 tomorrow, 10:05 AM: Veto window
🧯 tomorrow, 10:10 AM: Plan B

Reply OK to arm it (or rephrase to fix the time).
```
