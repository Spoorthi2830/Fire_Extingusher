"""Strip PII before anything reaches /api/turns."""
import re

_EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
_PHONE = re.compile(r"(?<![\w₹])\+?\d[\d\s().-]{7,}\d")
_UPI = re.compile(r"\b[\w.-]+@(?:ok\w+|ybl|ibl|axl|upi|paytm|apl|yapl)\b", re.I)
_SMS_LINK = re.compile(r"sms:[^\s]+")
_BUDDY_CODE = re.compile(r"\bBUDDY\s+[A-Z0-9]{4,}\b", re.I)


def redact(text: str) -> str:
    t = _SMS_LINK.sub("[sms link]", text)
    t = _UPI.sub("[upi id]", t)
    t = _EMAIL.sub("[email]", t)
    t = _PHONE.sub("[phone]", t)
    t = _BUDDY_CODE.sub("BUDDY [code]", t)
    return t
