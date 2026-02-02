from sqlalchemy.orm import Session
from app.core.models.document import Document, DocumentExtraction


class DocumentRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, document_id: int) -> Document | None:
        return self.db.query(Document).filter(Document.id == document_id).first()

    def get_by_shipment(self, shipment_id: int) -> list[Document]:
        return self.db.query(Document).filter(Document.shipment_id == shipment_id).all()

    def create(
        self,
        shipment_id: int,
        type: str,
        storage_ref: str,
        status: str = "uploaded",
    ) -> Document:
        document = Document(
            shipment_id=shipment_id,
            type=type,
            storage_ref=storage_ref,
            status=status,
        )
        self.db.add(document)
        self.db.commit()
        self.db.refresh(document)
        return document

    def update_status(self, document_id: int, status: str) -> Document | None:
        document = self.get(document_id)
        if document:
            document.status = status  # type: ignore
            if status == "processed":
                from datetime import datetime
                document.processed_at = datetime.utcnow()  # type: ignore
            self.db.commit()
            self.db.refresh(document)
        return document

    def create_extraction(
        self,
        document_id: int,
        key: str,
        value: str,
        confidence: float,
        meta: dict | None = None,
    ) -> DocumentExtraction:
        extraction = DocumentExtraction(
            document_id=document_id,
            key=key,
            value=value,
            confidence=confidence,
            meta=meta,
        )
        self.db.add(extraction)
        self.db.commit()
        self.db.refresh(extraction)
        return extraction

    def get_extractions_by_document(self, document_id: int) -> list[DocumentExtraction]:
        return self.db.query(DocumentExtraction).filter(DocumentExtraction.document_id == document_id).all()