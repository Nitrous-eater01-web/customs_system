from fastapi import FastAPI, APIRouter, Request, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.responses import (
    FileResponse,
    JSONResponse,
    StreamingResponse,
)
import os
import json
import asyncio
import time
from datetime import datetime

# ------------------------------------------------------------
# Create FastAPI app
# ------------------------------------------------------------
app = FastAPI(title="Ops Service")


# ------------------------------------------------------------
# Favicon
# ------------------------------------------------------------
@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    favicon_path = os.path.join(base_dir, "ui", "favicon.ico")
    if os.path.exists(favicon_path):
        return FileResponse(favicon_path, media_type="image/x-icon")
    from fastapi import HTTPException

    raise HTTPException(status_code=404, detail="favicon not found")


# ------------------------------------------------------------
# Routers (with proper /api prefixes)
# ------------------------------------------------------------
from app.routers import shipments, timeline
from app.api import (
    dashboard,
    shipments as shipments_api,
    timeline as timeline_api,
    search,
)

# Executive briefing stub
briefing_router = APIRouter()


@briefing_router.get("/briefings/daily")
async def get_daily_briefing():
    return {
        "date": datetime.utcnow().isoformat() + "Z",
        "summary": "Executive daily briefing is not yet fully implemented.",
        "highlights": [],
        "risks": [],
        "actions": [],
    }


# Attach routers with /api prefixes
app.include_router(shipments.router, prefix="/api/shipments")
app.include_router(timeline.router, prefix="/api/timeline")
app.include_router(briefing_router, prefix="/api")


# ------------------------------------------------------------
# Mock Endpoints
# ------------------------------------------------------------
@app.get("/api/events/stats")
def mock_events_stats():
    return {
        "total_events": 4,
        "by_type": [
            {"event_type": "shipment_created", "count": 1},
            {"event_type": "sla_warning", "count": 1},
            {"event_type": "status_update", "count": 2},
        ],
        "by_entity_type": [{"entity_type": "shipment", "count": 4}],
    }


@app.get("/api/events/stats/sla/")
def mock_sla_stats():
    return {
        "summary": "SLA summary stub",
        "stats": {"total_shipments": 1, "warning_count": 0, "breach_count": 0},
    }


# ------------------------------------------------------------
# Mock Shipments DB
# ------------------------------------------------------------
shipments_db = [
    {
        "id": "S00001607",
        "shipment": {"id": 1607},
        "ops": {
            "mode": "air",
            "origin": "LAX",
            "destination": "JFK",
            "goods_value": "$100,000",
            "incoterm": "FOB",
        },
        "parties": {},
        "routing": {},
        "metrics": {},
        "documents": [],
        "audit": {},
        "reasoning": {},
    }
]


@app.get("/api/shipments/")
def get_shipments():
    return shipments_db


@app.get("/api/shipments/{shipment_id}")
def get_shipment_by_id(shipment_id: str):
    return {"id": shipment_id, "details": "Stub shipment details"}


@app.post("/api/shipments/")
async def create_shipment(request: Request) -> JSONResponse:
    data = await request.json()
    new_id = max([s["shipment"]["id"] for s in shipments_db], default=0) + 1
    shipment = {
        "id": new_id,
        "external_reference": data.get("external_reference", f"SHIP-{new_id}"),
        "status": data.get("status", "created"),
        "origin": data.get("origin", ""),
        "destination": data.get("destination", ""),
        "sla_status": data.get("sla_status", "ok"),
        "documents": data.get("documents", []),
    }
    reasoning = f"Created shipment {shipment['id']}."
    shipments_db.append({"shipment": shipment, "reasoning": reasoning})
    return JSONResponse(
        content={"shipment": shipment, "reasoning": reasoning}, status_code=201
    )


# ------------------------------------------------------------
# Mock API Keys
# ------------------------------------------------------------
@app.get("/api/api-keys/")
def mock_api_keys():
    return [
        {
            "id": 1,
            "label": "Test Key",
            "key_preview": "test-****",
            "scopes": ["read", "write"],
            "revoked": False,
            "last_used_at": "2024-01-25T10:00:00Z",
        }
    ]


# ------------------------------------------------------------
# SSE Event Stream (must be ABOVE static mount)
# ------------------------------------------------------------
@app.get("/api/events/stream")
async def events_stream(request: Request):
    async def event_generator():
        while True:
            if await request.is_disconnected():
                break
            payload = {"type": "heartbeat", "ts": time.time()}
            yield f"data: {json.dumps(payload)}\n\n"
            await asyncio.sleep(15)

    return StreamingResponse(event_generator(), media_type="text/event-stream")


# ------------------------------------------------------------
# Document Extraction Mock
# ------------------------------------------------------------
@app.post("/api/documents/extract")
async def extract_document_main(file: UploadFile = File(...)):
    return {
        "filename": file.filename,
        "shipment": {
            "id": 9999,
            "status": "created",
            "origin": "LAX",
            "destination": "JFK",
            "sla_status": "met",
        },
        "message": "Document processed (mock response)",
    }


# ------------------------------------------------------------
# UI STATIC MOUNT — MUST BE LAST
# ------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UI_PATH = os.path.abspath(os.path.join(BASE_DIR, "..", "..", "ui"))

app.mount("/", StaticFiles(directory=UI_PATH, html=True), name="ui")


# ------------------------------------------------------------
# Test Endpoint
# ------------------------------------------------------------
@app.get("/test")
def test_endpoint():
    return {"message": "Server is running"}


# ------------------------------------------------------------
# Run directly
# ------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
