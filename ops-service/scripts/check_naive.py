import sys
from pathlib import Path

# Inject project root into sys.path
project_root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(project_root))

from app.db.database import SessionLocal
from app.core.models.api_key_rate_limit import APIKeyRateLimit

db = SessionLocal()
try:
    rows = db.query(APIKeyRateLimit).all()
    for r in rows:
        ws = r.window_start
        print(f"id={r.id} tzinfo={getattr(ws, 'tzinfo', None)} value={ws}")
finally:
    db.close()
