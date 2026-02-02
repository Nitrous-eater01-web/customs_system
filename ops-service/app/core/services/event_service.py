from sqlalchemy.orm import Session
from app.core.models.event import Event


class EventService:
    def __init__(self, db: Session):
        self.db = db

    def list_events(
        self,
        entity_type: str | None = None,
        entity_id: int | None = None,
        event_type: str | None = None,
        limit: int = 100,
    ):
        query = self.db.query(Event).order_by(Event.created_at.desc())

        if entity_type:
            query = query.filter(Event.entity_type == entity_type)
        if entity_id:
            query = query.filter(Event.entity_id == entity_id)
        if event_type:
            query = query.filter(Event.event_type == event_type)

        return query.limit(limit).all()

    def emit(
        self,
        event_type: str,
        entity_type: str,
        entity_id: int,
        payload: dict | None = None,
        created_by: int | None = None,
    ):
        event = Event(
            event_type=event_type,
            entity_type=entity_type,
            entity_id=entity_id,
            payload=payload,
            created_by=created_by,
        )
        self.db.add(event)
        self.db.commit()
        self.db.refresh(event)
        return event
