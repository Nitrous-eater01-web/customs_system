from datetime import datetime
from sqlalchemy.orm import Session
from app.db.database import SessionLocal
from app.core.models.document import Document, DocumentExtraction
from app.core.models.shipment import Shipment
from app.core.models.action import Action
from app.core.ai.engine import apply_rules
import requests
from app.core.config import settings  # wherever you keep config

def extract_document_fields(doc: Document) -> list[dict]:
    with open(doc.storage_ref, "rb") as f:
        file_bytes = f.read()
    resp = requests.post(
        settings.DOC_EXTRACTOR_URL,
        files={"file": ("document.pdf", file_bytes)},
        data={"document_type": doc.type},
        timeout=30,
    )
    resp.raise_for_status()
    data = resp.json()
    return data

def document_extraction_agent():
    db: Session = SessionLocal()
    try:
        docs = (
            db.query(Document)
            .filter(Document.status == "uploaded")
            .all()
        )

        for doc in docs:
            fields = extract_document_fields(doc)
            for f in fields:
                db.add(
                    DocumentExtraction(
                        document_id=doc.id,
                        key=f["key"],
                        value=f["value"],
                        confidence=f["confidence"],
                    )
                )
            doc.status = "processed"
            doc.processed_at = datetime.utcnow()

            # If shipment is delayed, create an action to flag it
            shipment: Shipment = doc.shipment
            if shipment.status == "delayed":
                raw_msg = (
                    f"Shipment {shipment.id} is delayed and has processed documents. "
                    f"Invoice {fields[0]['value']} may be relevant."
                )
                explanation = apply_rules(
                    context={"module": "agents", "task": "delayed_shipment_flag"},
                    raw_output=raw_msg,
                )
                db.add(
                    Action(
                        type="flag_shipment",
                        payload={
                            "shipment_id": shipment.id,
                            "reason": explanation,
                        },
                        status="pending",
                    )
                )

        db.commit()
    finally:
        db.close()
