from fastapi import APIRouter, Depends
from app.auth.api_key_auth import require_api_key

router = APIRouter(prefix="/integrations", tags=["Integrations"])


@router.post("/webhooks/test")
def test_webhook(auth=Depends(require_api_key(["events:write"]))):
    api_key, user = auth
    return {"message": f"Webhook test accepted for user {user.id}"}


@router.post("/shipments")
def push_shipment(auth=Depends(require_api_key(["shipments:write"]))):
    api_key, user = auth
    # TODO: implement shipment creation
    return {"message": f"Shipment accepted for user {user.id}"}


@router.get("/track/{tracking_number}")
def track_shipment(tracking_number: str, auth=Depends(require_api_key(["shipments:read"]))):
    api_key, user = auth
    # TODO: implement tracking lookup
    return {"tracking_number": tracking_number, "status": "IN_TRANSIT"}
