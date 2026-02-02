from fastapi import APIRouter

router = APIRouter()


@router.get("/api/shipments/{id}/timeline")
def get_timeline(id: str):
    return {
        "shipment_id": id,
        "events": [
            {"type": "ops", "message": "Shipment created"},
            {"type": "sla", "message": "SLA evaluated"},
            {"type": "agent", "message": "Agent checks completed"},
        ],
    }
