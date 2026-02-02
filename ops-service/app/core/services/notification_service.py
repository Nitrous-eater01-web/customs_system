import httpx
from app.core.models.event import Event


class NotificationService:
    def __init__(self):
        # Later: load from config or DB
        self.webhook_urls: list[str] = []

    def register_webhook(self, url: str):
        if url not in self.webhook_urls:
            self.webhook_urls.append(url)

    def handle_event(self, event: Event):
        # Log locally for now
        print(f"[NOTIFY] Event: {event.event_type} on {event.entity_type} {event.entity_id}")

        # Fire-and-forget webhooks (simple, synchronous version)
        for url in self.webhook_urls:
            try:
                httpx.post(
                    url,
                    json={
                        "id": event.id,
                        "event_type": event.event_type,
                        "entity_type": event.entity_type,
                        "entity_id": event.entity_id,
                        "payload": event.payload,
                        "created_at": event.created_at.isoformat() if event.created_at else None,
                    },
                    timeout=5.0,
                )
            except Exception as e:
                print(f"[WEBHOOK ERROR] {url}: {e}")
