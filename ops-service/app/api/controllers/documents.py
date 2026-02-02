from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import os
from ...db.database import get_db
from ...core.models.document import Document, DocumentExtraction
from ...core.models.shipment import Shipment

router = APIRouter(prefix="/api/documents", tags=["Documents"])

UPLOAD_DIR = "data/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_document(
    shipment_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    shipment = db.query(Shipment).get(shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    filename = f"{shipment_id}_{int(datetime.utcnow().timestamp())}_{file.filename}"
    path = os.path.join(UPLOAD_DIR, filename)

    with open(path, "wb") as f:
        content = await file.read()
        f.write(content)

    doc = Document(
        shipment_id=shipment_id,
        type="invoice",
        storage_ref=path,
        status="uploaded",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    return {"document_id": doc.id, "status": "uploaded"}

@router.post("/extract")
async def extract_document(file: UploadFile = File(...)):
    # Mock extraction logic: just echo back the filename and a fake shipment
    return {
        "filename": file.filename,
        "shipment": {
            "id": 9999,
            "status": "created",
            "origin": "LAX",
            "destination": "JFK",
            "sla_status": "met"
        },
        "message": "Document processed (mock response)"
    }
