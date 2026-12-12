"""Deterministic escalation ladder: severity + deadline -> timed steps."""
from datetime import datetime, timedelta

LEVELS = {
    1: ("🟢", "Remind"),
    2: ("🟡", "Prep pack"),
    3: ("🟠", "Alarm"),
    4: ("🔴", "Veto window: Plan B in 5 min unless you reply STOP"),
    5: ("🧯", "Plan B: alert your backup + damage control"),
}

GRACE = timedelta(minutes=5)
VETO = timedelta(minutes=5)


def plan(deadline: datetime, severity: str, now: datetime) -> list[tuple[int, datetime]]:
    lead = deadline - now
    steps: list[tuple[int, datetime]] = []
    if severity == "low":
        steps.append((1, deadline - min(timedelta(hours=1), lead * 0.5)))
    else:
        # Long lead: remind a day / 2h before. Short lead (demo): compress proportionally.
        if lead > timedelta(hours=26):
            steps.append((1, deadline - timedelta(hours=24)))
        elif lead > timedelta(hours=3):
            steps.append((1, deadline - timedelta(hours=2)))
        else:
            steps.append((1, now + lead * 0.2))
        steps.append((2, deadline - min(timedelta(minutes=30), lead * 0.5)))
        steps.append((3, deadline - min(timedelta(minutes=2), lead * 0.15)))
        if severity == "high":
            steps.append((4, deadline + GRACE))
            steps.append((5, deadline + GRACE + VETO))
    # never in the past; keep order
    floor = now + timedelta(seconds=20)
    out, last = [], floor
    for lvl, t in steps:
        t = max(t, last)
        out.append((lvl, t))
        last = t + timedelta(seconds=10)
    return out
