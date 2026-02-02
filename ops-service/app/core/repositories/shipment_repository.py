from typing import Sequence
from sqlalchemy.orm import Session
from app.core.models.shipment import Shipment, ShipmentEvent


class ShipmentRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, shipment_id: int) -> Shipment | None:
        return self.db.query(Shipment).filter(Shipment.id == shipment_id).first()

    def get_by_external_reference(self, external_reference: str) -> Shipment | None:
        return (
            self.db.query(Shipment)
            .filter(Shipment.external_reference == external_reference)
            .first()
        )

    def list(self, skip: int = 0, limit: int = 100) -> Sequence[Shipment]:
        return (
            self.db.query(Shipment)
            .order_by(Shipment.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create(
        self,
        *,
        external_reference: str | None,
        status: str,
        origin: str,
        destination: str,
        owner_id: int | None,
        customer_id: int | None,
    ) -> Shipment:
        shipment = Shipment(
            external_reference=external_reference,
            status=status,
            origin=origin,
            destination=destination,
            owner_id=owner_id,
            customer_id=customer_id,
        )
        self.db.add(shipment)
        self.db.commit()
        self.db.refresh(shipment)
        return shipment

    def update_status(self, shipment: Shipment, status: str) -> Shipment:
        shipment.status = status
        self.db.commit()
        self.db.refresh(shipment)
        return shipment

    def add_event(
        self,
        shipment: Shipment,
        event_type: str,
        description: str | None = None,
    ) -> ShipmentEvent:
        event = ShipmentEvent(
            shipment_id=shipment.id,
            event_type=event_type,
            description=description,
        )
        self.db.add(event)
        self.db.commit()
        self.db.refresh(event)
        return event

