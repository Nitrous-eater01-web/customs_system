from app.db.database import SessionLocal
from app.core.repositories.user_repository import UserRepository
from app.core.repositories.customer_repository import CustomerRepository
from app.core.services.shipment_service import ShipmentService
from app.core.models.event import Event
import json


def run():
    db = SessionLocal()
    try:
        users = UserRepository(db)
        customers = CustomerRepository(db)
        shipments = ShipmentService(db)

        # Seed user
        user = users.get_by_email("ops@example.com")
        if not user:
            user = users.create(email="ops@example.com", full_name="Ops Manager")

            # Manually set password hash since repository doesn't accept it
            user.password_hash = "$2b$12$examplehashfortestingonly"
            db.add(user)
            db.commit()

        # Seed customer
        customer = customers.get_by_reference("CUST-001")
        if not customer:
            customer = customers.create(
                name="Acme Logistics",
                reference_code="CUST-001",
                contact_email="contact@acme.com",
                contact_phone="555-1234",
            )

        # Always create demo shipments for dashboard
        demo_shipments = [
            {
                "external_reference": "hawb-t-e1539077778524.jpg",
                "origin": "LAX",
                "destination": "JFK",
                "owner_id": user.id,
                "customer_id": customer.id,
                "status": "air",
                "delay_risk": "high",
                "sla_status": "breach",
                "customs_status": "hold",
                "missing_docs": 1
            },
            {
                "external_reference": "hawb-t-e1539077778525.jpg",
                "origin": "ORD",
                "destination": "ATL",
                "owner_id": user.id,
                "customer_id": customer.id,
                "status": "air",
                "delay_risk": "low",
                "sla_status": "met",
                "customs_status": "clear",
                "missing_docs": 0
            }
        ]
        for ds in demo_shipments:
            shipment = shipments.shipments.get_by_external_reference(ds["external_reference"])
            if not shipment:
                # Only pass allowed fields to create_shipment
                shipment = shipments.create_shipment(
                    external_reference=ds["external_reference"],
                    origin=ds["origin"],
                    destination=ds["destination"],
                    owner_id=ds["owner_id"],
                    customer_id=ds["customer_id"]
                )
                # Set dashboard fields directly
                shipment.status = ds["status"]
                shipment.delay_risk = ds["delay_risk"]
                shipment.sla_status = ds["sla_status"]
                shipment.customs_status = ds["customs_status"]
                shipment.missing_docs = ds["missing_docs"]
                db.add(shipment)
                db.commit()

        # Seed event for each shipment
        for ds in demo_shipments:
            shipment = shipments.shipments.get_by_external_reference(ds["external_reference"])
            existing_events = db.query(Event).filter(
                Event.entity_type == "shipment",
                Event.entity_id == shipment.id
            ).first()
            if not existing_events:
                event = Event(
                    entity_type="shipment",
                    entity_id=shipment.id,
                    event_type="shipment_created",
                    payload=json.dumps({
                        "reference": shipment.external_reference,
                        "origin": shipment.origin,
                        "destination": shipment.destination,
                        "status": shipment.status
                    })
                )
                db.add(event)
                db.commit()
                print(f"Seeded shipment ID: {shipment.id}")

    finally:
        db.close()


if __name__ == "__main__":
    run()
