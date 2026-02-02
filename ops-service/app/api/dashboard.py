from fastapi import APIRouter
from app.core.sla.sla import (
    compute_ops_sla,
    compute_brokerage_sla,
    compute_domestic_sla,
    compute_warehouse_sla,
)
from app.core.agents.service import run_all_agents

router = APIRouter()


@router.get("/api/dashboard")
def get_dashboard():
    return {
        "kpi": {
            "ops": compute_ops_sla(),
            "brokerage": compute_brokerage_sla(),
            "domestic": compute_domestic_sla(),
            "warehouse": compute_warehouse_sla(),
        },
        "alerts": [],
        "ai_briefing": "Daily briefing not yet implemented",
        "agents": run_all_agents(),
    }
