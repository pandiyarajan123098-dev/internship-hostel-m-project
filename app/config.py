"""Application configuration and constants."""

import os
import secrets
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

DB_PATH = Path(os.getenv("HOSTELFLOW_DB_PATH", str(DATA_DIR / "hostelflow.db")))
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DB_PATH.as_posix()}")

# Persist a stable local secret if env var is not supplied (dev/local only)
_SECRET_FILE = DATA_DIR / ".jwt_secret"


def _load_secret() -> str:
    env_secret = os.getenv("HOSTELFLOW_JWT_SECRET")
    if env_secret:
        return env_secret
    if _SECRET_FILE.exists():
        return _SECRET_FILE.read_text(encoding="utf-8").strip()
    secret = secrets.token_urlsafe(48)
    _SECRET_FILE.write_text(secret, encoding="utf-8")
    return secret


JWT_SECRET = _load_secret()
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = int(os.getenv("HOSTELFLOW_JWT_EXPIRE_HOURS", "12"))
AUTH_COOKIE_NAME = "hostelflow_token"

HOSTEL_ORG_NAME = os.getenv("HOSTELFLOW_ORG_NAME", "HostelFlow · Flowboard Hostel")
HOSTEL_ORG_ADDRESS = os.getenv(
    "HOSTELFLOW_ORG_ADDRESS", "University Campus Road, Anna Nagar, Chennai - 600040"
)
HOSTEL_ORG_PHONE = os.getenv("HOSTELFLOW_ORG_PHONE", "+91 44 2620 4800")
HOSTEL_ORG_EMAIL = os.getenv("HOSTELFLOW_ORG_EMAIL", "finance@hostelflow.edu")
HOSTEL_GSTIN = os.getenv("HOSTELFLOW_GSTIN", "33AABCH1234F1Z5")

CURRENCY_SYMBOL = "₹"
CURRENCY_CODE = "INR"
