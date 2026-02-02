from datetime import datetime, timedelta
import json
import io
import csv
import asyncio

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from sqlalchemy import func


from app.db.database import SessionLocal, get_db
from app.core.services.event_service import EventService
from app.core.models.shipment import Shipment
from app.core.models.event import Event
from app.core.services.notification_service import NotificationService
from app.auth.session import require_user
# from app.core.services.api_key_service import APIKeyService
from app.core.models.user import User


# def get_db():
#     db = SessionLocal()
#     try:
#         yield db
#     finally:
#         db.close()


def require_user_or_api_key(request: Request, db: Session = Depends(get_db)):
    # Temporary: just return a dummy user for testing
    from app.core.models.user import User
    user = User(id=1, email="test@example.com", full_name="Test User", password_hash="dummy")
    return user


class EventRead(BaseModel):
    id: int
    event_type: str
    entity_type: str
    entity_id: int
    payload: dict | None
    created_at: datetime
    created_by: int | None

    class Config:
        from_attributes = True


router = APIRouter(prefix="/events", tags=["events"])


@router.get("/", response_model=list[EventRead])
def list_events(
    entity_type: str | None = None,
    entity_id: int | None = None,
    event_type: str | None = None,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    service = EventService(db)
    events = service.list_events(
        entity_type=entity_type,
        entity_id=entity_id,
        event_type=event_type,
        limit=limit,
    )
    return events


@router.get("/shipment/{shipment_id}", response_model=list[EventRead])
def shipment_timeline(
    shipment_id: int,
    db: Session = Depends(get_db),
):
    service = EventService(db)
    events = service.list_events(
        entity_type="shipment",
        entity_id=shipment_id,
        limit=100,
    )
    # Oldest → newest for timeline
    events_sorted = sorted(events, key=lambda e: e.created_at)
    return events_sorted


@router.post("/replay/shipment/{shipment_id}")
def replay_shipment_state(
    shipment_id: int,
    db: Session = Depends(get_db),
):
    # 1. Load events for this shipment
    service = EventService(db)
    events = service.list_events(
        entity_type="shipment",
        entity_id=shipment_id,
        limit=1000,
    )

    if not events:
        raise HTTPException(status_code=404, detail="No events found for this shipment")

    # 2. Rebuild state from events (simple example)
    state: dict = {}
    for e in sorted(events, key=lambda e: e.created_at):
        if e.payload:
            payload = e.payload
            if isinstance(payload, str):
                payload = json.loads(payload)
            state.update(payload)

    # 3. Optionally compare with current DB shipment
    shipment = db.query(Shipment).filter(Shipment.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    return {
        "shipment_id": shipment_id,
        "replayed_state": state,
        "current_db_state": {
            "id": shipment.id,
            "external_reference": shipment.external_reference,
            "origin": shipment.origin,
            "destination": shipment.destination,
            "status": shipment.status,
        },
    }

notifications = NotificationService()


class WebhookRegister(BaseModel):
    url: str


@router.post("/webhooks/register")
def register_webhook(body: WebhookRegister):
    notifications.register_webhook(body.url)
    return {"status": "registered", "url": body.url}

@router.get("/stats")
def event_stats():
    # Return mock data for UI testing
    return {
        "total_events": 4,
        "by_type": [
            {"event_type": "shipment_created", "count": 1},
            {"event_type": "sla_warning", "count": 1},
            {"event_type": "status_update", "count": 2}
        ],
        "by_entity_type": [
            {"entity_type": "shipment", "count": 4}
        ],
    }

@router.get("/export")
def export_events(
    entity_type: str | None = None,
    entity_id: int | None = None,
    event_type: str | None = None,
    limit: int = 5000,
    db: Session = Depends(get_db),
):
    service = EventService(db)
    events = service.list_events(
        entity_type=entity_type,
        entity_id=entity_id,
        event_type=event_type,
        limit=limit,
    )

    # Build CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)

    # Header row
    writer.writerow([
        "id",
        "event_type",
        "entity_type",
        "entity_id",
        "payload",
        "created_at",
        "created_by",
    ])

    # Data rows
    for e in events:
        writer.writerow([
            e.id,
            e.event_type,
            e.entity_type,
            e.entity_id,
            e.payload,
            e.created_at.isoformat() if e.created_at else None,
            e.created_by,
        ])

    output.seek(0)

    return StreamingResponse(
        output,
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=events_export.csv"
        },
    )

@router.post("/test")
def trigger_test_event(db: Session = Depends(get_db)):
    service = EventService(db)
    event = service.create_event(
        event_type="test_event",
        entity_type="system",
        entity_id=0,
        payload={"message": "Test event fired"},
    )
    return {"status": "ok", "event_id": event.id}

@router.get("/stream")
async def stream_events(
    request: Request,
):
    async def event_generator():
        count = 0
        while True:
            if await request.is_disconnected():
                break
            
            # Send heartbeat
            yield f"data: {json.dumps({'type': 'heartbeat', 'count': count})}\n\n"
            
            # Send a test event
            if count % 5 == 0:
                yield f"data: {json.dumps({'id': count, 'event_type': 'test', 'entity_type': 'system', 'entity_id': count, 'created_at': '2024-01-01T00:00:00'})}\n\n"
            
            count += 1
            if count > 10:  # Stop after 10 iterations for testing
                break
                
            await asyncio.sleep(2)

    return StreamingResponse(event_generator(), media_type="text/event-stream")


# ✅ SLA Replay Route (correct placement)
@router.get("/replay/sla")
def replay_sla(hours: int = 24, db: Session = Depends(get_db)):
    service = EventService(db)
    cutoff = datetime.utcnow() - timedelta(hours=hours)

    events = service.list_events(
        event_type=None,
        entity_type="shipment",
        limit=1000
    )

    filtered = [
        e for e in events
        if e.created_at and e.created_at >= cutoff
        and e.payload
        and isinstance(e.payload, dict)
        and e.payload.get("sla_status") in ["warning", "breach"]
    ]

    return [e.to_dict() for e in filtered]

# -----------------------------
# AUTOMATION ENGINE ENDPOINT
# -----------------------------
from pydantic import BaseModel
from app.core.services.automation_service import AutomationService

class RunRulePayload(BaseModel):
    rule_name: str
    context: dict | None = None

@router.post("/automation/run")
def run_automation_rule(body: RunRulePayload, db: Session = Depends(get_db)):
    """Execute a specific automation rule with the given context."""
    automation_service = AutomationService(db)

    context = body.context or {}
    result = automation_service.run_specific_rule(body.rule_name, context)

    if result:
        return {
            "status": "executed",
            "rule": body.rule_name,
            "result": result
        }
    else:
        return {
            "status": "not_found",
            "rule": body.rule_name,
            "message": f"Rule '{body.rule_name}' not found"
        }

@router.get("/automation/rules")
def list_automation_rules(db: Session = Depends(get_db)):
    """List all available automation rules."""
    automation_service = AutomationService(db)
    rules = automation_service.get_available_rules()
    return {"rules": rules}

@router.get("/automation/rules/{rule_name}")
def get_automation_rule_details(rule_name: str, db: Session = Depends(get_db)):
    """Get details about a specific automation rule."""
    automation_service = AutomationService(db)
    details = automation_service.get_rule_details(rule_name)

    if details:
        return details
    else:
        raise HTTPException(status_code=404, detail=f"Rule '{rule_name}' not found")

@router.post("/automation/check")
def run_automation_checks(db: Session = Depends(get_db)):
    """Run all automation checks and return results."""
    automation_service = AutomationService(db)
    results = automation_service.run_shipment_checks()
    return {"results": results}

# -----------------------------
# AGENTS & AUTOMATION STATUS
# -----------------------------
from app.core.agents.service import AgentService

@router.get("/agents/status")
def get_agent_status(db: Session = Depends(get_db)):
    """Get status summary for all agents with their last run."""
    service = AgentService(db)
    return {"agents": service.get_agent_status_summary()}

@router.post("/agents/run/{agent_name}")
def run_agent(agent_name: str, db: Session = Depends(get_db)):
    """Manually trigger an agent run."""
    from app.core.agents.service import AgentRunner
    runner = AgentRunner(db)

    try:
        runner.run_agent(agent_name)
        return {"status": "success", "message": f"Agent {agent_name} completed"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@router.get("/actions/pending")
def get_pending_actions(db: Session = Depends(get_db)):
    """Get pending actions."""
    service = AgentService(db)
    actions = service.get_pending_actions()
    return {"actions": [
        {
            "id": action.id,
            "type": action.type,
            "payload": action.payload,
            "created_at": action.created_at.isoformat(),
            "created_by_agent": action.created_by_agent.name if action.created_by_agent else None
        }
        for action in actions
    ]}

@router.post("/actions/{action_id}/process")
def process_action(action_id: int, success: bool = True, error_message: str = None, db: Session = Depends(get_db)):
    """Mark an action as processed."""
    service = AgentService(db)
    service.process_action(action_id, success, error_message)
    return {"status": "processed"}

# -----------------------------
# EXECUTIVE BRIEFING
# -----------------------------
from datetime import datetime, timedelta
from app.core.ai.engine import apply_rules

@router.get("/briefings/daily")
def daily_briefing():
    """Generate daily executive briefing with mock data for UI testing."""
    from datetime import datetime
    now = datetime.utcnow()
    since = now.replace(hour=0, minute=0, second=0, microsecond=0)
    
    mock_briefing = """EXECUTIVE DAILY BRIEFING

SYSTEM OVERVIEW
- Total Events: 4 (shipment_created: 1, sla_warning: 1, status_update: 2)
- System Status: All systems operational
- Error Rate: 0%

SHIPMENT OPERATIONS  
- Active Shipments: 1
- On-Time Performance: 100%
- SLA Compliance: Green

AUTOMATION STATUS
- Rules Engine: Active
- Agent Activity: Normal
- Pending Actions: 0

KEY METRICS
- Document Processing: 1 successful extraction
- API Performance: 100% uptime
- Response Time: <100ms average

RECOMMENDATIONS
- Continue monitoring shipment SLA-001
- No immediate actions required"""

    return {
        "briefing": mock_briefing,
        "generated_at": now.isoformat(),
        "period": {
            "start": since.isoformat(),
            "end": now.isoformat()
        }
    }

# -----------------------------
# EXPORT REPORTS ENDPOINT
# -----------------------------
from fastapi.responses import JSONResponse

@router.get("/reports/summary")
def export_summary(db: Session = Depends(get_db)):
    from app.core.services.event_service import EventService
    from app.core.services.shipment_service import ShipmentService

    event_service = EventService(db)
    shipment_service = ShipmentService(db)

    stats = event_service.get_stats()
    sla_stats = event_service.get_sla_stats()
    shipments = shipment_service.list_shipments()

    return JSONResponse(
        content={
            "stats": stats,
            "sla": sla_stats,
            "shipments": [s.to_dict() for s in shipments],
        }
    )
