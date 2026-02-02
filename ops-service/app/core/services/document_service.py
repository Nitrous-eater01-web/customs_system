import os
from pathlib import Path
from sqlalchemy.orm import Session
from app.core.repositories.shipment_repository import ShipmentRepository
from app.core.repositories.document_repository import DocumentRepository
from app.core.models.document import Document


class DocumentService:
    def __init__(self, db: Session):
        self.db = db
        self.shipments = ShipmentRepository(db)
        self.documents = DocumentRepository(db)

    def upload_document(self, shipment_id: int, file, type: str = "invoice") -> Document:
        # For now, store in uploads/ directory
        upload_dir = "uploads"
        os.makedirs(upload_dir, exist_ok=True)
        file_path = f"{upload_dir}/{file.filename}"
        with open(file_path, "wb") as f:
            f.write(file.file.read())
        
        return self.documents.create(
            shipment_id=shipment_id,
            type=type,
            storage_ref=file_path,
            status="uploaded"
        )

    def extract_document_fields(self, document: Document) -> list[dict]:
        # Stubbed extraction - in real implementation, use OCR/LLM
        # For demo, return dummy data based on type
        if document.type == "invoice":
            return [
                {"key": "invoice_number", "value": "INV-12345", "confidence": 0.98},
                {"key": "port_of_loading", "value": "LAX", "confidence": 0.94},
                {"key": "total_amount", "value": "1500.00", "confidence": 0.95},
            ]
        elif document.type == "BOL":
            return [
                {"key": "bol_number", "value": "BOL-67890", "confidence": 0.97},
                {"key": "vessel_name", "value": "Ever Given", "confidence": 0.92},
            ]
        else:
            return [
                {"key": "document_type", "value": document.type, "confidence": 1.0},
            ]

    def process_document(self, document_id: int):
        document = self.documents.get(document_id)
        if not document or document.status != "uploaded":
            return
        
        fields = self.extract_document_fields(document)
        for field in fields:
            self.documents.create_extraction(
                document_id=document_id,
                key=field["key"],
                value=field["value"],
                confidence=field["confidence"]
            )
        
        self.documents.update_status(document_id, "processed")

    def get_document_with_extractions(self, document_id: int):
        document = self.documents.get(document_id)
        if document:
            extractions = self.documents.get_extractions_by_document(document_id)
            return {
                "document": document,
                "extractions": extractions
            }
        return None

    def attach_document_to_shipment(
        self,
        shipment_id: int,
        file_path: Path,
        doc_type: str,
    ):
        shipment = self.shipments.get(shipment_id)
        if not shipment:
            raise ValueError("Shipment not found")

        # Placeholder: in future, store metadata + content in S3/Blob/etc.
        # For now, just emit an event.
        self.shipments.add_event(
            shipment,
            event_type=f"document_{doc_type}_attached",
            description=f"Document attached at {file_path}",
        )
        return shipment
