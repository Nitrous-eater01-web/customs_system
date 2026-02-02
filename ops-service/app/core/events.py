from sqlalchemy.orm import Session
from app.core.services.event_service import EventService


def emit_event(
    db: Session,
    event_type: str,
    entity_type: str,
    entity_id: int,
    payload: dict | None = None,
    created_by: int | None = None,
):
    service = EventService(db)
    return service.emit(
        event_type=event_type,
        entity_type=entity_type,
        entity_id=entity_id,
        payload=payload,
        created_by=created_by,
    )
