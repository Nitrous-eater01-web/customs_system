from fastapi import APIRouter, Query, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.models.shipment import Shipment
from app.core.models.document import Document

router = APIRouter()
PREFIXES = {"s": "ops", "b": "brokerage", "d": "domestic", "w": "warehouse"}

@router.get("/api/search")
def search_shipments(q: str, db: Session = Depends(get_db)):
    query = q.strip().lower()
    results = []
    # 1. Detect prefixed shipment numbers
    if len(query) > 1 and query[0] in PREFIXES:
        prefix = query[0]
        numeric = query[1:]
        if numeric.isdigit():
            shipment = db.query(Shipment).get(int(numeric))
            if shipment:
                results.append({
                    "id": shipment.id,
                    "prefix": prefix.upper(),
                    "module": PREFIXES[prefix],
                })
                return {"results": results}
    # 2. Search by numeric ID or partial
    if query.isdigit():
        matches = db.query(Shipment).filter(Shipment.id.like(f"%{query}%")).all()
        for m in matches:
            results.append({
                "id": m.id,
                "prefixes": ["S", "B", "D", "W"],
                "module": "multi",
            })
    # 3. Search by party
    party_matches = db.query(Shipment).filter(
        (getattr(Shipment, "shipper_name", None).ilike(f"%{query}%")) |
        (getattr(Shipment, "consignee_name", None).ilike(f"%{query}%")) |
        (getattr(Shipment, "local_client_name", None).ilike(f"%{query}%"))
    ).all()
    for m in party_matches:
        results.append({
            "id": m.id,
            "prefixes": ["S", "B", "D", "W"],
            "module": "multi",
            "match_type": "party",
        })
    # 4. Search by document content
    doc_matches = db.query(Document).filter(Document.extracted_text.ilike(f"%{query}%")).all()
    for d in doc_matches:
        results.append({
            "id": d.shipment_id,
            "prefixes": ["S", "B", "D", "W"],
            "module": "multi",
            "match_type": "document",
        })
    # 5. Search by status
    status_matches = db.query(Shipment).filter(Shipment.status.ilike(f"%{query}%")).all()
    for m in status_matches:
        results.append({
            "id": m.id,
            "prefixes": ["S", "B", "D", "W"],
            "module": "multi",
            "match_type": "status",
        })
    return {"results": results}
