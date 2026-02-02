from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from ...db.database import get_db
from ...core.models.agent import Agent, AgentRun
from ...core.models.action import Action

router = APIRouter(prefix="/api/agents", tags=["Agents"])

@router.get("/status")
def get_agents_status(db: Session = Depends(get_db)):
    agents = db.query(Agent).all()

    runs_subq = (
        db.query(
            AgentRun.agent_id,
            func.max(AgentRun.started_at).label("last_run"),
            func.max(AgentRun.status).label("last_status"),
        )
        .group_by(AgentRun.agent_id)
        .subquery()
    )

    result = []
    for a in agents:
        row = (
            db.query(runs_subq.c.last_run, runs_subq.c.last_status)
            .filter(runs_subq.c.agent_id == a.id)
            .first()
        )
        pending_actions = (
            db.query(Action)
            .filter(Action.status == "pending")
            .count()
        )
        result.append(
            {
                "id": a.id,
                "name": a.name,
                "type": a.type,
                "status": a.status,
                "last_heartbeat": a.last_heartbeat,
                "last_run": row.last_run if row else None,
                "last_run_status": row.last_status if row else None,
                "pending_actions": pending_actions,
            }
        )

    return result
