from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ...db.database import get_db
from ...core.models.shipment import Shipment

router = APIRouter()

@router.get("/api/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    from ...core.sla.sla import compute_ops_sla, compute_brokerage_sla, compute_domestic_sla, compute_warehouse_sla

    # Get a sample shipment for SLA calculations (first shipment)
    shipment = db.query(Shipment).first()
    sla = {}
    if shipment:
        sla["ops"] = compute_ops_sla(shipment)
        sla["brokerage"] = compute_brokerage_sla(shipment)
        sla["domestic"] = compute_domestic_sla(shipment)
        sla["warehouse"] = compute_warehouse_sla(shipment)
    # Ops KPIs
    ops_total = db.query(Shipment).filter(Shipment.status == "air").count()
    ops_delayed = db.query(Shipment).filter(Shipment.delay_risk == "high").count()
    ops_sla_breaches = db.query(Shipment).filter(Shipment.sla_status == "breach").count()

    # Brokerage KPIs
    brokerage_pending = db.query(Shipment).filter(Shipment.entry_number == None).count()
    brokerage_holds = db.query(Shipment).filter(Shipment.customs_status == "hold").count()
    brokerage_missing_docs = db.query(Shipment).filter(Shipment.missing_docs == True).count()

    # Domestic KPIs
    domestic_pickup_pending = db.query(Shipment).filter(Shipment.pickup_status == "pending").count()
    domestic_delivery_pending = db.query(Shipment).filter(Shipment.delivery_status == "pending").count()
    domestic_late_deliveries = db.query(Shipment).filter(Shipment.delivery_status == "late").count()

    # Warehouse KPIs
    warehouse_receiving_pending = db.query(Shipment).filter(Shipment.receiving_status == "pending").count()
    warehouse_putaway_pending = db.query(Shipment).filter(Shipment.putaway_status == "pending").count()
    warehouse_damage_reports = db.query(Shipment).filter(Shipment.damage_report != None).count()

    kpis = {
        "ops": {
            "total": ops_total,
            "delayed": ops_delayed,
            "sla_breaches": ops_sla_breaches,
        },
        "brokerage": {
            "pending_entries": brokerage_pending,
            "holds": brokerage_holds,
            "missing_docs": brokerage_missing_docs,
        },
        "domestic": {
            "pickup_pending": domestic_pickup_pending,
            "delivery_pending": domestic_delivery_pending,
            "late_deliveries": domestic_late_deliveries,
        },
        "warehouse": {
            "receiving_pending": warehouse_receiving_pending,
            "putaway_pending": warehouse_putaway_pending,
            "damage_reports": warehouse_damage_reports,
        },
    }

    alerts = []
    if ops_sla_breaches > 0:
        alerts.append(f"{ops_sla_breaches} SLA breaches in Ops")
    if brokerage_holds > 0:
        alerts.append(f"{brokerage_holds} shipments on customs hold")
    if domestic_late_deliveries > 0:
        alerts.append(f"{domestic_late_deliveries} late domestic deliveries")
    if warehouse_damage_reports > 0:
        alerts.append(f"{warehouse_damage_reports} warehouse damage reports")

    # Sample agent data
    agents = [
        {"name": "Ops Agent", "status": "Active", "role": "Operations", "color": "#4CAF50"},
        {"name": "Brokerage Agent", "status": "Idle", "role": "Brokerage", "color": "#2196F3"},
        {"name": "Domestic Agent", "status": "Active", "role": "Domestic", "color": "#FFC107"},
        {"name": "Warehouse Agent", "status": "Active", "role": "Warehouse", "color": "#9C27B0"}
    ]

    ai_briefing = {
        "summary": "Operations are stable with a few areas requiring attention.",
        "highlights": alerts,
    }

    return {
        "kpis": kpis,
        "alerts": alerts,
        "ai_briefing": ai_briefing,
        "agents": agents,
        "sla": sla,
    }
