"""Conversation handling + the scheduler that walks every armed task up its ladder."""
import asyncio
import json
import logging
import os
import re
import secrets
from datetime import datetime, timedelta, timezone
from urllib.parse import quote

from . import db, ladder, linq
from .parser import IST, TaskParse, human, parse
from .redact import redact

log = logging.getLogger("engine")

HELP = (
    "🧯 Fire Extinguisher here. Reminders tell you, I act.\n\n"
    "Text me a task + deadline + what you'd lose, e.g.\n"
    "“Pay electricity by 18th, ₹500 late fee”\n\n"
    "Then: done · snooze 10 · stop · status · buddy"
)
YES = {"ok", "okay", "yes", "y", "yep", "arm", "arm it", "go", "👍", "sure", "confirm"}


def number() -> str:
    return os.getenv("LINQ_NUMBER", "").strip()


def record(role: str, text: str) -> None:
    with db.conn() as c:
        c.execute("INSERT INTO turns(role,text,at) VALUES(?,?,?)", (role, redact(text), db.iso(db.now_utc())))
        c.execute("DELETE FROM turns WHERE id NOT IN (SELECT id FROM turns ORDER BY id DESC LIMIT 50)")


async def say(chat_id: str, text: str) -> None:
    record("bot", text)
    await linq.send_text(chat_id, text)


def plan_text(p: TaskParse, deadline: datetime, steps: list[tuple[int, datetime]]) -> str:
    sev = {"low": "LOW", "medium": "MED", "high": "HIGH"}[p.severity]
    lines = [f"🧯 Got it: “{p.title}”", f"⏰ Deadline: {human(deadline)} IST"]
    if p.loss:
        lines.append(f"💸 If missed: {p.loss} ({sev})")
    lines.append("")
    for lvl, t in steps:
        emoji, label = ladder.LEVELS[lvl]
        lines.append(f"{emoji} {human(t)}: {label.split(':')[0]}")
    lines.append("")
    lines.append("Reply OK to arm it (or rephrase to fix the time).")
    return "\n".join(lines)


def plan_json(p: TaskParse, deadline: datetime, steps: list[tuple[int, datetime]]) -> dict:
    return {
        "title": p.title,
        "deadline_human": human(deadline) + " IST",
        "severity": p.severity,
        "loss": p.loss,
        "steps": [
            {"level": lvl, "emoji": ladder.LEVELS[lvl][0], "label": ladder.LEVELS[lvl][1], "when_human": human(t)}
            for lvl, t in steps
        ],
        "plan_b": p.buddy_message if p.severity == "high" else "",
        "prep_items": p.prep_items,
        "damage_control": p.damage_control,
    }


# ---------- buddy ----------

def buddy_code(owner: str) -> str:
    with db.conn() as c:
        row = c.execute("SELECT code FROM buddies WHERE owner_chat_id=?", (owner,)).fetchone()
        if row:
            return row["code"]
        code = secrets.token_hex(3).upper()
        c.execute("INSERT INTO buddies(owner_chat_id, code) VALUES(?,?)", (owner, code))
        return code


def buddy_of(owner: str) -> str | None:
    with db.conn() as c:
        row = c.execute("SELECT buddy_chat_id FROM buddies WHERE owner_chat_id=?", (owner,)).fetchone()
        return row["buddy_chat_id"] if row and row["buddy_chat_id"] else None


def buddy_invite(owner: str) -> str:
    code = buddy_code(owner)
    link = f"sms:{number()}?&body={quote('BUDDY ' + code)}" if number() else f"BUDDY {code}"
    return (
        "🧑‍🚒 Pick a backup (flatmate, partner, colleague). Forward them this. "
        f"They tap it once to become your Plan B:\n{link}"
    )


# ---------- inbound ----------

async def handle(chat_id: str, text: str, has_audio: bool = False) -> None:
    record("user", text or ("🎤 [voice note]" if has_audio else ""))
    t = (text or "").strip()
    low = t.lower()

    if has_audio and not t:
        await say(chat_id, "🎤 Voice arming lands in the next version. Type it for now, e.g. “Submit claim by Fri 6pm or I lose ₹3200”.")
        return
    if low in {"start", "hi", "hello", "help", "hey", "menu"}:
        await say(chat_id, HELP)
        return
    m = re.fullmatch(r"buddy\s+([a-z0-9]{4,12})", low)
    if m:
        await link_buddy(chat_id, m.group(1).upper())
        return
    if low in {"buddy", "backup", "plan b"}:
        await say(chat_id, buddy_invite(chat_id))
        return
    if low in YES:
        await arm(chat_id)
        return
    if low in {"done", "did it", "finished", "✅", "paid", "booked", "submitted"}:
        await done(chat_id)
        return
    if low in {"stop", "cancel", "veto"}:
        await stop(chat_id)
        return
    m = re.fullmatch(r"snooze\s*(\d{1,3})?\s*(m|min|mins|minutes)?", low)
    if m:
        await snooze(chat_id, int(m.group(1) or 10))
        return
    if low in {"status", "list", "tasks"}:
        await status(chat_id)
        return

    p, deadline = await parse(t)
    if p is None:
        await say(chat_id, "I couldn't find a deadline in that. Try: “Renew passport appointment by Mon 9am or I lose the slot”.")
        return
    steps = ladder.plan(deadline, p.severity, db.now_utc())
    with db.conn() as c:
        c.execute("UPDATE tasks SET status='cancelled' WHERE chat_id=? AND status='pending'", (chat_id,))
        c.execute(
            "INSERT INTO tasks(chat_id,title,deadline_at,loss,severity,prep_items,damage_control,buddy_message,status,created_at)"
            " VALUES(?,?,?,?,?,?,?,?, 'pending', ?)",
            (chat_id, p.title, db.iso(deadline), p.loss, p.severity, json.dumps(p.prep_items),
             p.damage_control, p.buddy_message, db.iso(db.now_utc())),
        )
    await say(chat_id, plan_text(p, deadline, steps))


async def arm(chat_id: str) -> None:
    with db.conn() as c:
        task = c.execute(
            "SELECT * FROM tasks WHERE chat_id=? AND status='pending' ORDER BY id DESC LIMIT 1", (chat_id,)
        ).fetchone()
        if not task:
            await say(chat_id, "Nothing to arm yet. Text me a task with a deadline first.")
            return
        deadline = datetime.fromisoformat(task["deadline_at"])
        steps = ladder.plan(deadline, task["severity"], db.now_utc())
        c.execute("UPDATE tasks SET status='armed' WHERE id=?", (task["id"],))
        c.executemany(
            "INSERT INTO steps(task_id, level, run_at) VALUES(?,?,?)",
            [(task["id"], lvl, db.iso(t)) for lvl, t in steps],
        )
    msg = f"✅ Armed. I'll handle the chasing. Reply done when “{task['title']}” is finished."
    if task["severity"] == "high" and not buddy_of(chat_id):
        msg += "\n\n" + buddy_invite(chat_id)
    await say(chat_id, msg)


def _latest_open(c, chat_id: str):
    return c.execute(
        "SELECT * FROM tasks WHERE chat_id=? AND status IN ('firing','armed') "
        "ORDER BY CASE status WHEN 'firing' THEN 0 ELSE 1 END, deadline_at LIMIT 1",
        (chat_id,),
    ).fetchone()


async def done(chat_id: str) -> None:
    with db.conn() as c:
        task = _latest_open(c, chat_id)
        if not task:
            await say(chat_id, "No open fires. 🧯 You're all clear.")
            return
        c.execute("UPDATE tasks SET status='done' WHERE id=?", (task["id"],))
        c.execute("UPDATE steps SET status='cancelled' WHERE task_id=? AND status='pending'", (task["id"],))
        left = c.execute("SELECT COUNT(*) n FROM tasks WHERE chat_id=? AND status IN ('armed','firing')", (chat_id,)).fetchone()["n"]
    await say(chat_id, f"🔥➡️💨 Fire out: “{task['title']}”. Nice.\n{left} still armed.")


async def stop(chat_id: str) -> None:
    with db.conn() as c:
        task = _latest_open(c, chat_id)
        if not task:
            await say(chat_id, "Nothing to stop.")
            return
        c.execute("UPDATE tasks SET status='cancelled' WHERE id=?", (task["id"],))
        c.execute("UPDATE steps SET status='cancelled' WHERE task_id=? AND status='pending'", (task["id"],))
    vetoed = " Plan B vetoed, nobody was contacted." if task["status"] == "firing" else ""
    await say(chat_id, f"🛑 Stopped “{task['title']}”.{vetoed}")


async def snooze(chat_id: str, minutes: int) -> None:
    with db.conn() as c:
        task = _latest_open(c, chat_id)
        if not task:
            await say(chat_id, "Nothing to snooze.")
            return
        nxt = c.execute(
            "SELECT * FROM steps WHERE task_id=? AND status='pending' ORDER BY run_at LIMIT 1", (task["id"],)
        ).fetchone()
        if not nxt:
            await say(chat_id, "Nothing left to snooze on that one.")
            return
        new_at = max(datetime.fromisoformat(nxt["run_at"]), db.now_utc()) + timedelta(minutes=minutes)
        c.execute("UPDATE steps SET run_at=? WHERE id=?", (db.iso(new_at), nxt["id"]))
    await say(chat_id, f"😴 Snoozed {minutes} min. Next nudge {human(new_at)}. The deadline doesn't move though: {human(datetime.fromisoformat(task['deadline_at']))}.")


async def status(chat_id: str) -> None:
    with db.conn() as c:
        rows = c.execute(
            "SELECT * FROM tasks WHERE chat_id=? AND status IN ('armed','firing') ORDER BY deadline_at", (chat_id,)
        ).fetchall()
    if not rows:
        await say(chat_id, "No armed tasks. Text me one with a deadline.")
        return
    lines = ["🧯 Armed:"] + [
        f"{'🔴' if r['status']=='firing' else '•'} {r['title']}: {human(datetime.fromisoformat(r['deadline_at']))}" for r in rows
    ]
    await say(chat_id, "\n".join(lines))


async def link_buddy(buddy_chat: str, code: str) -> None:
    with db.conn() as c:
        row = c.execute("SELECT owner_chat_id FROM buddies WHERE code=?", (code,)).fetchone()
        if not row:
            await say(buddy_chat, "That backup code didn't match. Ask your friend to resend it.")
            return
        if row["owner_chat_id"] == buddy_chat:
            await say(buddy_chat, "That's your own code. Forward it to a friend so they can be your backup.")
            return
        c.execute("UPDATE buddies SET buddy_chat_id=?, linked_at=? WHERE code=?", (buddy_chat, db.iso(db.now_utc()), code))
        owner = row["owner_chat_id"]
    await say(buddy_chat, "🧑‍🚒 You're now someone's Plan B. I'll only text you if they miss something important. Thanks!")
    await say(owner, "🧑‍🚒 Your backup is linked. High-stakes misses will reach them after a 5-min veto window.")


# ---------- scheduler ----------

async def run_step(step, task) -> None:
    chat = task["chat_id"]
    title = task["title"]
    deadline = datetime.fromisoformat(task["deadline_at"])
    lvl = step["level"]
    if lvl == 1:
        await say(chat, f"🟢 Heads up: “{title}” is due {human(deadline)}. Reply done when it's handled.")
    elif lvl == 2:
        items = json.loads(task["prep_items"] or "[]")
        prep = "\n".join(f"• {i}" for i in items) or "• Get everything you need open and ready"
        await say(chat, f"🟡 Prep pack for “{title}” (due {human(deadline)}):\n{prep}")
    elif lvl == 3:
        await say(chat, f"🟠 ALARM 🔊 “{title}” is due in moments ({human(deadline)}). Do it now, then reply done.")
    elif lvl == 4:
        with db.conn() as c:
            c.execute("UPDATE tasks SET status='firing' WHERE id=?", (task["id"],))
        who = "your backup" if buddy_of(chat) else "you (no backup linked yet)"
        await say(chat, f"🔴 Deadline passed for “{title}” and no done from you.\nPlan B goes to {who} in 5 min. Reply STOP to veto, done if you did it.")
    elif lvl == 5:
        buddy = buddy_of(chat)
        if buddy:
            await say(buddy, f"🧯 Plan B request: {task['buddy_message']}")
            await say(chat, f"🔥 Plan B fired: your backup has been asked to step in.\n🧯 Damage control: {task['damage_control']}")
        else:
            fwd = f"sms:?&body={quote(task['buddy_message'])}"
            await say(chat, f"🔥 Missed “{title}”. No backup linked, so forward this to someone who can help:\n{fwd}\n🧯 Damage control: {task['damage_control']}")
        with db.conn() as c:
            c.execute("UPDATE tasks SET status='fired' WHERE id=?", (task["id"],))


async def tick() -> None:
    now = db.iso(db.now_utc())
    with db.conn() as c:
        due = c.execute(
            "SELECT s.*, t.status AS tstatus FROM steps s JOIN tasks t ON t.id=s.task_id "
            "WHERE s.status='pending' AND s.run_at<=? ORDER BY s.run_at LIMIT 50",
            (now,),
        ).fetchall()
        # claim them first so a step can never run twice
        for s in due:
            c.execute("UPDATE steps SET status='ran', ran_at=? WHERE id=? AND status='pending'", (now, s["id"]))
    for s in due:
        if s["tstatus"] not in ("armed", "firing"):
            continue
        with db.conn() as c:
            task = c.execute("SELECT * FROM tasks WHERE id=?", (s["task_id"],)).fetchone()
        if task and task["status"] in ("armed", "firing"):
            try:
                await run_step(s, task)
            except Exception:
                log.exception("step %s failed", s["id"])


async def scheduler_loop() -> None:
    while True:
        try:
            await tick()
        except Exception:
            log.exception("tick failed")
        await asyncio.sleep(15)


def stats() -> dict:
    with db.conn() as c:
        rows = dict(c.execute("SELECT status, COUNT(*) FROM tasks GROUP BY status").fetchall())
    return {
        "armed": sum(rows.get(k, 0) for k in ("armed", "firing", "fired", "done")),
        "done": rows.get("done", 0),
        "fired": rows.get("fired", 0),
    }


def live() -> dict:
    """Current state of the most urgent fire, for the companion page mascot. Redacted, no chat ids."""
    with db.conn() as c:
        task = c.execute(
            "SELECT * FROM tasks WHERE status IN ('firing','armed') "
            "ORDER BY CASE status WHEN 'firing' THEN 0 ELSE 1 END, deadline_at LIMIT 1"
        ).fetchone()
        if task is None:
            recent = c.execute(
                "SELECT * FROM tasks WHERE status IN ('done','fired') AND created_at >= ? ORDER BY id DESC LIMIT 1",
                (db.iso(db.now_utc() - timedelta(minutes=30)),),
            ).fetchone()
            if recent is None:
                return {"level": 0, "title": "", "deadline_human": "", "status": "idle"}
            task = recent
        ran = c.execute(
            "SELECT MAX(level) m FROM steps WHERE task_id=? AND status='ran'", (task["id"],)
        ).fetchone()["m"] or 0
    level: int | str = "done" if task["status"] == "done" else (5 if task["status"] == "fired" else ran)
    return {
        "level": level,
        "title": redact(task["title"]),
        "deadline_human": human(datetime.fromisoformat(task["deadline_at"])),
        "status": task["status"],
    }


def turns(limit: int = 5) -> list[dict]:
    with db.conn() as c:
        rows = c.execute("SELECT role, text, at FROM turns ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
    return [dict(r) for r in reversed(rows)]


async def brain(text: str) -> dict:
    """Stateless dry-run for judges: same parser + ladder, nothing stored or sent."""
    t = (text or "").strip()
    if not t:
        return {"reply": HELP, "plan": None}
    if t.lower() in {"start", "help", "hi", "hello"}:
        return {"reply": HELP, "plan": None}
    p, deadline = await parse(t)
    if p is None:
        return {"reply": "I couldn't find a deadline in that. Try: “Pay rent by 5th or ₹1000 late fee”.", "plan": None}
    steps = ladder.plan(deadline, p.severity, datetime.now(timezone.utc))
    return {"reply": plan_text(p, deadline, steps), "plan": plan_json(p, deadline, steps)}
