from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.models.shipment import Shipment
from app.core.models.document import Document

# from app.core.models.event import Event, BrokerageEvent, DomesticEvent, WarehouseEvent, DocumentEvent, AgentAction
from app.core.ai.engine import apply_rules

router = APIRouter()

# @router.get("/api/shipments/{shipment_id}/ai-summary")
# def get_cross_module_summary(shipment_id: int, db: Session = Depends(get_db)):
#     shipment = db.query(Shipment).get(shipment_id)
#     if not shipment:
#         return {"summary": {"summary": "Shipment not found.", "risks": ["Not found"], "actions": []}}
#     # Load module data (simplified for demo)
#     ops = {"details": {}, "routing": {}, "metrics": {}}
#     brokerage = {"entry": {}, "duties": {}, "issues": []}
#     domestic = {"pickup": {}, "delivery": {}, "routing": {}}
#     warehouse = {"receiving": {}, "putaway": {}, "inventory": {}}
#     documents = [d for d in shipment.documents]
#     # Timeline: call timeline endpoint logic
#     timeline = []
#     # context
#     context = {
#         "shipment_id": shipment.id,
#         "ops": ops,
#         "brokerage": brokerage,
#         "domestic": domestic,
#         "warehouse": warehouse,
#         "documents": documents,
#         "timeline": timeline,
#     }
#     # Placeholder AI output
#     raw_output = {
#         "summary": "Shipment is progressing normally across all modules.",
#         "risks": [],
#         "actions": [],
#     }
#     final_output = apply_rules(context, raw_output)
#     return {"summary": final_output}
