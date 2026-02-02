from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.services.document_service import DocumentService
from app.core.models.document import Document, DocumentExtraction
from pydantic import BaseModel
from typing import List


class DocumentRead(BaseModel):
    id: int
    shipment_id: int
    type: str
    storage_ref: str
    status: str
    created_at: str
    processed_at: str | None

    class Config:
        from_attributes = True


class DocumentExtractionRead(BaseModel):
    id: int
    document_id: int
    key: str
    value: str
    confidence: float
    meta: dict | None

    class Config:
        from_attributes = True


class DocumentWithExtractions(BaseModel):
    document: DocumentRead
    extractions: List[DocumentExtractionRead]


router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.post("/upload", response_model=DocumentRead)
def upload_document(
    shipment_id: int,
    file: UploadFile = File(...),
    type: str = "invoice",
    db: Session = Depends(get_db)
):
    service = DocumentService(db)
    try:
        document = service.upload_document(shipment_id, file, type)
        return DocumentRead.from_orm(document)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{document_id}/process")
def process_document(document_id: int, db: Session = Depends(get_db)):
    service = DocumentService(db)
    service.process_document(document_id)
    return {"message": "Document processed"}


@router.get("/{document_id}", response_model=DocumentWithExtractions)
def get_document(document_id: int, db: Session = Depends(get_db)):
    service = DocumentService(db)
    result = service.get_document_with_extractions(document_id)
    if not result:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return {
        "document": DocumentRead.from_orm(result["document"]),
        "extractions": [DocumentExtractionRead.from_orm(ext) for ext in result["extractions"]]
    }
