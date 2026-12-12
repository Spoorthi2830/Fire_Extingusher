"""Turn a messy text ("Book Tatkal for Fri, opens tmrw 10am, if I miss it I'm stuck") into a structured task.

Claude does the language understanding; the deadline is re-validated in code and always echoed back to the user.
If Claude is unavailable, slow, or refuses, a deterministic parser (dateparser + keyword rules) takes over.
"""
import logging
import os
import re
from datetime import datetime, timedelta
from typing import Literal
from zoneinfo import ZoneInfo

from pydantic import BaseModel, Field

log = logging.getLogger("parser")
IST = ZoneInfo("Asia/Kolkata")
MODEL = os.getenv("CLAUDE_MODEL", "claude-haiku-5-5")
OPENROUTER_MODEL = "anthropic/claude-haiku-5.5"


def _client_and_model():
    """Direct Anthropic key wins; otherwise route through OpenRouter's Anthropic-compatible endpoint."""
    import anthropic

    if os.getenv("ANTHROPIC_API_KEY"):
        return anthropic.AsyncAnthropic(timeout=15.0, max_retries=0), MODEL
    key = (os.getenv("OPENROUTER_API_KEY") or "").strip().strip('"')
    if key:
        client = anthropic.AsyncAnthropic(
            base_url="https://openrouter.ai/api", api_key=None, auth_token=key, timeout=15.0, max_retries=0
        )
        return client, os.getenv("OPENROUTER_MODEL", OPENROUTER_MODEL)
    return None, None


class TaskParse(BaseModel):
    is_task: bool = Field(description="False if the message is chit-chat / a question, not a task with a deadline")
    title: str = Field(description="Short imperative task title, max 60 chars, e.g. 'Book Tatkal BLR→Hubli (Fri)'")
    deadline_local: str = Field(description="Deadline in Asia/Kolkata as 'YYYY-MM-DD HH:MM' (24h). For windows that open (Tatkal), use the opening time.")
    loss: str = Field(description="What the user loses if missed, in their words, max 60 chars; '' if not stated")
    severity: Literal["low", "medium", "high"] = Field(description="low=no real loss; medium=fee/annoyance; high=money, seat, deadline, job or reputation loss")
    prep_items: list[str] = Field(description="2-3 concrete prep steps to do 30 min before, each max 50 chars")
    damage_control: str = Field(description="One-line best fallback if truly missed (e.g. next train / pay late fee and ask for waiver), max 110 chars")
    buddy_message: str = Field(description="Message to send the user's backup person asking them to step in, max 160 chars, mention the task and deadline")


SYSTEM = (
    "You extract tasks for 'Fire Extinguisher', an iMessage bot for deadlines that must not be missed. "
    "Users are mostly in Bengaluru, India (IST). Never suggest the bot itself books, pays or logs in anywhere: "
    "prep steps and fallbacks are things the user or their backup does. Be concrete and brief."
)


async def _claude_parse(text: str, now: datetime) -> TaskParse | None:
    try:
        client, model = _client_and_model()
        if client is None:
            return None
        resp = await client.messages.parse(
            model=model,
            max_tokens=1500,
            system=SYSTEM,
            messages=[{
                "role": "user",
                "content": f"Now (Asia/Kolkata): {now.strftime('%A %Y-%m-%d %H:%M')}\nUser message: {text}",
            }],
            output_format=TaskParse,
        )
        if resp.stop_reason == "refusal":
            return None
        return resp.parsed_output
    except Exception as e:
        log.warning("claude parse failed, using fallback: %s", e)
        return None


_HIGH = re.compile(r"stuck|lose|lost|deposit|seat|fine|penalt|fired|scold|boss|client|deadline|tatkal|exam|visa|rent|expire", re.I)
_MED = re.compile(r"fee|late|charge|remind|bill|pay|submit|renew|due", re.I)


def _fallback_parse(text: str, now: datetime) -> TaskParse | None:
    from dateparser.search import search_dates

    settings = {
        "PREFER_DATES_FROM": "future",
        "TIMEZONE": "Asia/Kolkata",
        "RETURN_AS_TIMEZONE_AWARE": True,
        "RELATIVE_BASE": now.replace(tzinfo=None),
    }
    rel = re.search(r"\bin\s+(\d{1,3})\s*(m|min|mins|minutes?|h|hr|hrs|hours?)\b", text, re.I)
    dom = re.search(r"\b(?:by|on|before|due)\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)\b", text, re.I)
    if not rel and dom and 1 <= int(dom.group(1)) <= 28:
        day = int(dom.group(1))
        cand = now.replace(day=day, hour=18, minute=0, second=0, microsecond=0)
        if cand <= now:
            cand = (cand.replace(day=1) + timedelta(days=32)).replace(day=day)
        found_dom = [(dom.group(0), cand)]
    else:
        found_dom = None
    if found_dom:
        future = found_dom
    elif rel:
        n = int(rel.group(1))
        delta = timedelta(hours=n) if rel.group(2).lower().startswith("h") else timedelta(minutes=n)
        future = [(rel.group(0), now + delta)]
    else:
        found = search_dates(text, languages=["en"], settings=settings) or []
        # ignore bare numbers ("3200") and absurd dates; prefer the last-mentioned future datetime
        future = [
            (s, d) for s, d in found
            if d > now and d < now + timedelta(days=400) and not re.fullmatch(r"[\d₹,.\s]+", s)
        ]
    if not future:
        return None
    phrase, deadline = future[-1]
    if deadline.hour == 0 and deadline.minute == 0 and not re.search(r"\b(12\s*am|midnight|00:00)\b", phrase, re.I):
        deadline = deadline.replace(hour=18)  # date without time -> 6pm
    title = re.sub(r"\s+", " ", text.replace(phrase, "")).strip(" ,.-") or text
    title = re.split(r"[.!,;]| if | or else | otherwise | or ", title, maxsplit=1, flags=re.I)[0]
    title = re.sub(r"\s+(by|before|on|at|until|till|due|opens?|in)$", "", title.strip(" ,"), flags=re.I)[:60] or "Your task"
    loss_m = re.search(r"(?:if i miss it|or else|otherwise|\bor)\s*,?\s*(.+)$", text, re.I) or re.search(
        r"(₹?\s?\d[\d,]*\s*(?:late fee|fee|fine|penalty|charge))", text, re.I)
    severity = "high" if _HIGH.search(text) else "medium" if _MED.search(text) else "low"
    return TaskParse(
        is_task=True,
        title=title[0].upper() + title[1:],
        deadline_local=deadline.astimezone(IST).strftime("%Y-%m-%d %H:%M"),
        loss=(loss_m.group(1).strip(" .")[:60] if loss_m else ""),
        severity=severity,
        prep_items=["Open the site/app you need and stay logged in", "Keep payment (UPI) and documents ready"],
        damage_control="If it's missed, ask for an extension or the next available slot right away.",
        buddy_message=f"Hi! They missed '{title[:50]}' (due {deadline.astimezone(IST).strftime('%a %d %b, %I:%M %p')}). Can you step in?",
    )


async def parse(text: str) -> tuple[TaskParse | None, datetime | None]:
    """Returns (parsed, deadline_utc). parsed=None means 'not a task'."""
    now = datetime.now(IST)
    p = await _claude_parse(text, now)
    if p is None:
        p = _fallback_parse(text, now)
    if p is None or not p.is_task:
        return None, None
    try:
        deadline = datetime.strptime(p.deadline_local, "%Y-%m-%d %H:%M").replace(tzinfo=IST)
    except ValueError:
        fb = _fallback_parse(text, now)
        if fb is None:
            return None, None
        p.deadline_local = fb.deadline_local
        deadline = datetime.strptime(fb.deadline_local, "%Y-%m-%d %H:%M").replace(tzinfo=IST)
    if deadline <= now:
        deadline = now + timedelta(minutes=10)  # never schedule in the past; user confirms the echo anyway
    return p, deadline


def human(dt: datetime) -> str:
    d = dt.astimezone(IST)
    today = datetime.now(IST).date()
    day = "today" if d.date() == today else "tomorrow" if d.date() == today + timedelta(days=1) else d.strftime("%a %d %b")
    return f"{day}, {d.strftime('%I:%M %p').lstrip('0')}"
