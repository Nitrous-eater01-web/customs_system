from fastapi import APIRouter
from app.core.sla.sla import overall_status, sla_explanation
from app.core.agents.service import run_all_agents

router = APIRouter()


@router.get("/api/shipments/{id}/ai-summary")
def get_ai_summary(id: str):
    return {
        "shipment_id": id,
        "sla": overall_status(),
        "explanation": sla_explanation(),
        "agents": run_all_agents(),
    }
