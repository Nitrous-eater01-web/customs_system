
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
from app.db.database import SessionLocal
from app.core.models.shipment import Shipment

def seed_dashboard_fields():
    db = SessionLocal()
    shipments = db.query(Shipment).all()
    for shipment in shipments:
        shipment.delay_risk = "low"
        shipment.sla_status = "met"
        shipment.customs_status = "clear"
        shipment.missing_docs = 0
    db.commit()
    db.close()
    print(f"Seeded dashboard fields for {len(shipments)} shipments.")

if __name__ == "__main__":
    seed_dashboard_fields()
