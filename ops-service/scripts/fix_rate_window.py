# scripts/fix_rate_window.py
import sys
from pathlib import Path
from datetime import timezone
from sqlalchemy.orm import Session

# Ensure project root is on sys.path so `import app` works
project_root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(project_root))

# DB session factory - adjust only if your project uses a different name/location
from app.db.database import SessionLocal

# Correct model import based on your repo scan
from app.core.models.api_key_rate_limit import APIKeyRateLimit

def fix_rate_window(dry_run: bool = True):
    db: Session = SessionLocal()
    try:
        rows = db.query(APIKeyRateLimit).all()
        print(f"Found {len(rows)} rate limit rows")
        changed = 0

        for r in rows:
            ws = r.window_start
            if ws is None:
                continue
            if getattr(ws, "tzinfo", None) is None:
                print(f"Naive timestamp found (id={r.id}): {ws!r}")
                if not dry_run:
                    r.window_start = ws.replace(tzinfo=timezone.utc)
                    changed += 1

        if not dry_run:
            db.commit()
            print(f"Committed {changed} updated rows")
        else:
            print(f"Dry run complete. {changed} rows would be updated (no commit).")
    finally:
        db.close()

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Fix naive window_start timestamps")
    parser.add_argument("--apply", action="store_true", help="Apply changes (commit). Without this flag the script runs in dry-run mode.")
    args = parser.parse_args()
    fix_rate_window(dry_run=not args.apply)
