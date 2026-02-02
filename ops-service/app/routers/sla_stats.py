from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db, get_shipments_last_update
from datetime import datetime, timezone
from app.core.ai.engine import apply_rules

router = APIRouter(prefix="/api/events/stats/sla", tags=["sla"])

@router.get("/")
def get_sla_stats(db: Session = Depends(get_db)):
    shipments = get_shipments_last_update(db)
    now = datetime.now(timezone.utc)

    stats = {
        "total_shipments": len(shipments),
        "warning_count": 0,
        "breach_count": 0
    }

    for s in shipments:
        last_update = s.last_update if hasattr(s, "last_update") else s["last_update"]
        if last_update is None:
            continue

        # Normalize last_update to UTC-aware datetime
        if isinstance(last_update, str):
            try:
                last_update = datetime.fromisoformat(last_update)
            except Exception:
                # fallback: skip if unparsable
                continue

        if last_update.tzinfo is None:
            last_update = last_update.replace(tzinfo=timezone.utc)
        else:
            last_update = last_update.astimezone(timezone.utc)

        delta_hours = (now - last_update).total_seconds() / 3600

        if delta_hours > 12:
            stats["breach_count"] += 1
        elif delta_hours > 4:
            stats["warning_count"] += 1

    # Generate SLA explanation text
    total_events = len(shipments)  # This might not be accurate, but using as placeholder
    active_shipments = stats["total_shipments"] - stats["warning_count"] - stats["breach_count"]
    sla_warnings = stats["warning_count"]
    sla_breaches = stats["breach_count"]

    raw_text = f"""
SLA Summary:
- Total events: {total_events}
- Active shipments: {active_shipments}
- SLA warnings: {sla_warnings}
- SLA breaches: {sla_breaches}
"""

    final_text = apply_rules(
        context={"module": "sla", "task": "explanation"},
        raw_output=raw_text,
    )

    return {"summary": final_text, "stats": stats}
