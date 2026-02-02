from sqlalchemy.orm import Session

from app.core.repositories.shipment_repository import ShipmentRepository
from app.core.repositories.customer_repository import CustomerRepository
from app.core.repositories.user_repository import UserRepository
from app.core.models.shipment import Shipment
from app.core.events import emit_event
from app.core.services.notification_service import NotificationService


class ShipmentService:
    def __init__(self, db: Session):
        self.db = db
        self.shipments = ShipmentRepository(db)
        self.customers = CustomerRepository(db)
        self.users = UserRepository(db)
        self.notifications = NotificationService()

    def create_shipment(
        self,
        *,
        external_reference: str | None,
        origin: str,
        destination: str,
        owner_id: int | None,
        customer_id: int | None,
    ) -> Shipment:
        # Basic validation hooks
        if owner_id is not None and self.users.get(owner_id) is None:
            raise ValueError("Owner not found")

        if customer_id is not None and self.customers.get(customer_id) is None:
            raise ValueError("Customer not found")

        shipment = self.shipments.create(
            external_reference=external_reference,
            status="created",
            origin=origin,
            destination=destination,
            owner_id=owner_id,
            customer_id=customer_id,
        )

        # Emit global event
        from app.core.events import emit_event
        event = emit_event(
            self.db,
            event_type="shipment_created",
            entity_type="shipment",
            entity_id=shipment.id,
            payload={
                "reference": shipment.external_reference,
                "origin": shipment.origin,
                "destination": shipment.destination,
                "status": shipment.status
            }
        )

        # Notification hook
        self.notifications.handle_event(event)

        return shipment

    def update_status(
        self,
        shipment_id: int,
        new_status: str,
        description: str | None = None,
    ) -> Shipment:
        shipment = self.shipments.get(shipment_id)
        if not shipment:
            raise ValueError("Shipment not found")

        # Simple status engine placeholder
        allowed_statuses = {"created", "in_transit", "delivered", "cancelled"}
        if new_status not in allowed_statuses:
            raise ValueError(f"Invalid status: {new_status}")

        shipment = self.shipments.update_status(shipment, new_status)

        # Emit global event
        event = emit_event(
            self.db,
            event_type="shipment.status_changed",
            entity_type="shipment",
            entity_id=shipment.id,
            payload={
                "new_status": shipment.status,
                "description": description,
            },
        )

        # Optional: notify on status change too
        self.notifications.handle_event(event)

        return shipment

    def list_shipments(self, skip: int = 0, limit: int = 100):
        return self.shipments.list(skip=skip, limit=limit)

    def get_shipment(self, shipment_id: int) -> Shipment | None:
        return self.shipments.get(shipment_id)
