"""Create the Linq webhook subscription once the Render URL is live.

Usage:
  LINQ_API_KEY=... python scripts/subscribe_webhook.py https://<your-app>.onrender.com [+1YOURLINQNUMBER]

Prints the signing secret (whsec_...). Linq shows it only once: paste it into Render as LINQ_WEBHOOK_SECRET.
"""
import json
import os
import sys
import urllib.request

base = sys.argv[1].rstrip("/")
body = {
    "target_url": f"{base}/webhook/linq?version=2026-02-03",
    "subscribed_events": ["message.received"],
}
if len(sys.argv) > 2:
    body["phone_numbers"] = [sys.argv[2]]
req = urllib.request.Request(
    "https://api.linqapp.com/api/partner/v3/webhook-subscriptions",
    data=json.dumps(body).encode(),
    method="POST",
    headers={"Authorization": f"Bearer {os.environ['LINQ_API_KEY']}", "Content-Type": "application/json"},
)
with urllib.request.urlopen(req) as r:
    out = json.loads(r.read())
print(json.dumps(out, indent=2))
print("\n>>> Set LINQ_WEBHOOK_SECRET on Render to:", out.get("signing_secret"))
