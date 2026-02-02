
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.models.shipment import Shipment
from app.core.models.action import Action
from app.core.ai.engine import apply_rules
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/briefings", tags=["Briefings"])

@router.get("/daily")
def daily_executive_briefing(db: Session = Depends(get_db)):
    # For now, reuse delayed shipments briefing logic
    return delayed_shipments_briefing(db)

@router.get("/delayed")
def delayed_shipments_briefing(db: Session = Depends(get_db)):
    now = datetime.utcnow()
    since = now - timedelta(days=1)

    delayed = (
        db.query(Shipment)
        .filter(
            Shipment.status == "delayed",
            Shipment.updated_at >= since,
        )
        .all()
    )

    actions = (
        db.query(Action)
        .filter(
            Action.type == "flag_shipment",
            Action.created_at >= since,
        )
        .all()
    )

    raw = f"""
Delayed Shipments Briefing ({since.date()} → {now.date()})

Delayed shipments in last 24h: {len(delayed)}
Automation flags created: {len(actions)}

Highlights:
"""

    for s in delayed[:10]:
        raw += f"- Shipment {s.id} is delayed (status: {s.status}).\n"

    raw += "\nAutomation Notes:\n"
    for a in actions[:10]:
        raw += f"- {a.payload.get('reason', '')}\n"

    final = apply_rules(
        context={"module": "briefing", "task": "delayed_shipments"},
        raw_output=raw,
    )

    return {
        "briefing": final,
        "delayed_count": len(delayed),
        "actions_count": len(actions),
        "generated_at": now,
    }
