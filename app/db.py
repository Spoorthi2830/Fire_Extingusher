"""SQLite storage. One connection per call; tiny write volume, so this is plenty for the hackathon."""
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone

DB_PATH = os.getenv("DB_PATH", "data/fire.db")

SCHEMA = """
CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_id TEXT NOT NULL,
    title TEXT NOT NULL,
    deadline_at TEXT NOT NULL,          -- ISO-8601 UTC
    loss TEXT NOT NULL DEFAULT '',
    severity TEXT NOT NULL DEFAULT 'medium',
    prep_items TEXT NOT NULL DEFAULT '[]',   -- JSON list
    damage_control TEXT NOT NULL DEFAULT '',
    buddy_message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',   -- pending|armed|firing|fired|done|cancelled
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    level INTEGER NOT NULL,
    run_at TEXT NOT NULL,               -- ISO-8601 UTC
    status TEXT NOT NULL DEFAULT 'pending',  -- pending|ran|cancelled
    ran_at TEXT
);
CREATE TABLE IF NOT EXISTS buddies (
    owner_chat_id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    buddy_chat_id TEXT,
    linked_at TEXT
);
CREATE TABLE IF NOT EXISTS turns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL,                 -- user|bot
    text TEXT NOT NULL,                 -- already redacted
    at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS seen_events (
    event_id TEXT PRIMARY KEY,
    at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
    hashed_id TEXT PRIMARY KEY,
    first_seen TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_steps_due ON steps(status, run_at);
CREATE INDEX IF NOT EXISTS idx_tasks_chat ON tasks(chat_id, status);
"""


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat()


@contextmanager
def conn():
    c = sqlite3.connect(DB_PATH, timeout=10)
    c.row_factory = sqlite3.Row
    try:
        yield c
        c.commit()
    finally:
        c.close()


def init() -> None:
    d = os.path.dirname(DB_PATH)
    if d:
        os.makedirs(d, exist_ok=True)
    with conn() as c:
        c.executescript(SCHEMA)
