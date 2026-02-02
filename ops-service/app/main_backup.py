import os
import sys

ROOT: str = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT: str = os.path.dirname(ROOT)

if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)


from fastapi import FastAPI
from fastapi.responses import FileResponse


# from app.core.models.api_key import APIKey
# from app.core.models.api_key_usage import APIKeyUsage
# from app.core.models.api_key_rate_limit import APIKeyRateLimit
# from app.core.models.user import User
# from app.core.services.api_key_service import APIKeyService
# from app.auth.api_key_auth import extract_raw_key


# ---------------------------------------------------------
# CREATE FASTAPI APP
# ---------------------------------------------------------
app = FastAPI(title="Ops Service")

# ---------------------------------------------------------
# CORS MIDDLEWARE (for UI requests from browser)
# ---------------------------------------------------------
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],  # Allow all origins for development
#     allow_credentials=True,
#     allow_methods=["*"],  # Allow all HTTP methods
#     allow_headers=["*"],  # Allow all headers
# )

import asyncio

# @app.on_event("startup")
# async def start_sla_scheduler():
#     print("Starting automation engine...")
#     # Start the automation engine (includes SLA checks)
#     # asyncio.create_task(run_sla_checks())
#     print("Automation engine started")

#     print("Loading AI registry...")
#     # Load AI rules registry on startup
#     try:
#         from app.core.ai.registry import RuleRegistry
#         RuleRegistry.load()
#         print("AI registry loaded successfully")
#     except Exception as e:
#         print(f"Warning: Could not load AI registry: {e}")
#         import traceback
#         traceback.print_exc()
#     #     # Don't raise exception, just warn
#     print("Startup complete - AI registry loading disabled for testing")

# @app.middleware("http")
# async def log_api_key_usage(request, call_next):
#     start = time.time()
#     raw_key = None
#
#     # Try to extract API key (if present)
#     try:
#         raw_key = extract_raw_key(request)
#     except Exception:
#         raw_key = None
#
#     response = await call_next(request)
#     latency_ms = int((time.time() - start) * 1000)
#
#     if raw_key:
#         db_gen = get_db()
#         db: Session = next(db_gen)
#         try:
#             hashed = APIKeyService._hash_key(raw_key)
#             api_key = db.query(APIKey).filter(APIKey.hashed_key == hashed).first()
#
#             if api_key:
#                 usage = APIKeyUsage(
#                     api_key_id=api_key.id,
#                     method=request.method,
#                     path=request.url.path,
#                     status_code=response.status_code,
#                     latency_ms=latency_ms,
#                 )
#                 db.add(usage)
#                 db.commit()
#         finally:
#             try:
#                 next(db_gen)
#             except StopIteration:
#                 pass
#
#     return response

# @app.middleware("http")
# async def rate_limit_api_keys(request, call_next):
#     try:
#         # 1) Extract raw key (or bypass if none)
#         try:
#             raw_key = extract_raw_key(request)
#         except Exception:
#             raw_key = None
#
#         if not raw_key:
#             return await call_next(request)
#
#         # 2) DB session
#         db_gen = get_db()
#         db: Session = next(db_gen)
#
#         try:
#             # 3) Resolve API key
#             hashed = APIKeyService._hash_key(raw_key)
#             api_key = db.query(APIKey).filter(APIKey.hashed_key == hashed).first()
#
#             if not api_key:
#                 return await call_next(request)
#
#             # 4) Current time (always aware)
#             now = datetime.now(timezone.utc)
#
#             # 5) Load or create rate-limit row
#             rate = api_key.rate_limit
#             print("DEBUG BEFORE: rate =", repr(rate), "type =", type(rate))
#
#             if not rate:
#                 print("DEBUG: Creating new rate-limit row for API key", api_key.id)
#                 rate = APIKeyRateLimit(
#                     api_key_id=api_key.id,
#                     window_start=now,
#                     request_count=1,
#                     limit=1000,
#                 )
#                 db.add(rate)
#                 db.commit()
#                 db.refresh(rate)
#
#             print("DEBUG AFTER: rate =", repr(rate), "type =", type(rate))
#
#             # 6) Normalize window_start to ALWAYS be aware
#             window_start = rate.window_start
#
#             if window_start is None:
#                 # If somehow null, reset window
#                 window_start = now
#                 rate.window_start = now
#                 rate.request_count = 0
#                 db.commit()
#                 db.refresh(rate)
#
#             # If DB gave us naive, force UTC tzinfo
#             if window_start.tzinfo is None:
#                 print("DEBUG: window_start was naive, normalizing to UTC:", repr(window_start))
#                 window_start = window_start.replace(tzinfo=timezone.utc)
#                 rate.window_start = window_start
#                 db.commit()
#                 db.refresh(rate)
#
#             # 7) Window expiration
#             elapsed = (now - window_start).total_seconds()
#             if elapsed > RATE_LIMIT_WINDOW_SECONDS:
#                 rate.window_start = now
#                 rate.request_count = 0
#                 db.commit()
#                 db.refresh(rate)
#
#             # 8) Increment and enforce
#             rate.request_count += 1
#             db.commit()
#
#             if rate.request_count > rate.limit:
#                 from fastapi import Response
#                 return Response(
#                     content="Rate limit exceeded",
#                     status_code=429,
#                     media_type="text/plain",
#                 )
#
#             # 9) Proceed
#             response = await call_next(request)
#             return response
#
#         finally:
#             db.close()
#
#     except Exception as e:
#         print("Rate limit middleware error:", repr(e))
#         return await call_next(request)

# ---------------------------------------------------------


# ---------------------------------------------------------
# PUBLIC ROUTES
# ---------------------------------------------------------
# # app.include_router(auth_router)
# # app.include_router(scopes_router.router, prefix="/api")
# # app.include_router(api_keys.router, prefix="/api")
# app.include_router(integrations_router.router, prefix="/api")
# app.include_router(ai_rules_router, prefix="/ai/rules")
# app.include_router(brand_voice_router, prefix="/ai/brand-voice")


# ---------------------------------------------------------
# PROTECTED INTERNAL DASHBOARD ROUTES (temporarily disabled for UI testing)
# ---------------------------------------------------------
# app.include_router(events_router, prefix="/api")  # , dependencies=[Depends(require_user)])
# app.include_router(shipments_router, prefix="/api/shipments")  # , dependencies=[Depends(require_user)])
# app.include_router(users_router, prefix="/api/users")  # , dependencies=[Depends(require_user)])
# app.include_router(customers_router, prefix="/api/customers")  # , dependencies=[Depends(require_user)])
# app.include_router(sla_stats_router)  # , dependencies=[Depends(require_user)])


@app.get("/test-router")
def test_router() -> dict[str, str]:
    return {"message": "Router endpoint works"}


# Mock endpoints for UI testing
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
        "summary": "Step-by-step analysis:\n1. Executive Summary: ## Analysis\n2. SLA Summary:\n3. - Total events: 1\n4. - Active shipments: 1\n5. - SLA warnings: 0\n6. - SLA breaches: 0\n\nRationale: Based on current shipment status and SLA metrics.",
        "stats": {"total_shipments": 1, "warning_count": 0, "breach_count": 0},
    }


@app.get("/api/shipments/")
def mock_shipments():
    return [
        {
            "shipment": {
                "id": 1,
                "external_reference": "TEST-001",
                "status": "created",
                "origin": "LAX",
                "destination": "JFK",
                "sla_status": "ok",
                "documents": [],
            },
            "reasoning": "Step-by-step analysis:\n1. Executive Summary: ## Analysis\n2. Shipment 1 is currently in state 'created'.\n3. Last update was 0.5 hours ago.\n4. SLA status: ok.\n\nRationale: Based on current shipment status and SLA metrics.",
        }
    ]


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


# # app.include_router(documents_router)  # , dependencies=[Depends(require_user)])


@app.get("/test")
def test_endpoint() -> dict[str, str]:
    return {"message": "Server is running"}


@app.get("/favicon.ico")
def favicon() -> FileResponse:
    return FileResponse("ui/favicon.ico")


# ---------------------------------------------------------
# ROOT
# ---------------------------------------------------------
@app.get("/test")
def test() -> dict[str, str]:
    return {"message": "Server is working"}


# ---------------------------------------------------------
# STATIC UI (temporarily using direct route for testing)
# ---------------------------------------------------------
# ui_path = os.path.join(PROJECT_ROOT, "ui")
# app.mount("/ui", StaticFiles(directory=ui_path), name="ui")
# ui_path = os.path.join(PROJECT_ROOT, "ui")
# app.mount("/ui", StaticFiles(directory=ui_path), name="ui")

# @app.get("/test-ui")
# def serve_ui():
#     return "<html><body><h1>V.I.N.C.E. Dashboard</h1><p>Server is working!</p></body></html>"

# @app.get("/ui/{path:path}")
# def serve_ui_files(path: str):
#     file_path = os.path.join(PROJECT_ROOT, "ui", path)
#     print(f"Serving file: {file_path}")
#     if os.path.exists(file_path):
#         return FileResponse(file_path)
#     else:
#         print(f"File not found: {file_path}")
#         raise HTTPException(status_code=404, detail="File not found")
