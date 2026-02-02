from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.database import get_db
from app.core.services.api_key_service import APIKeyService
from app.core.models.api_key import APIKey
from app.core.models.user import User
from app.auth.session import require_user

router = APIRouter(prefix="/api-keys", tags=["API Keys"])


# ---------------------------
# Create a new API key
# ---------------------------
class APIKeyCreate(BaseModel):
    scopes: list[str]


@router.post("/", status_code=201)
def create_api_key(
    body: APIKeyCreate,
    user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    raw_key = APIKeyService.create_api_key(
        db=db,
        user=user,
        scopes=body.scopes,
    )

    return {
        "api_key": raw_key,
        "message": "Store this key securely. It will not be shown again."
    }


# ---------------------------
# List API keys for the current user
# ---------------------------
@router.get("/")
def list_api_keys(
    user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    keys = (
        db.query(APIKey)
        .filter(APIKey.user_id == user.id)
        .order_by(APIKey.created_at.desc())
        .all()
    )

    return [
        {
            "id": k.id,
            "scopes": k.scopes,
            "created_at": k.created_at,
            "last_used_at": k.last_used_at,
            "revoked_at": k.revoked_at,
        }
        for k in keys
    ]


# ---------------------------
# Revoke an API key
# ---------------------------
@router.delete("/{key_id}")
def revoke_api_key(
    key_id: int,
    user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    api_key = (
        db.query(APIKey)
        .filter(APIKey.id == key_id, APIKey.user_id == user.id)
        .first()
    )

    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API key not found",
        )

    APIKeyService.revoke_key(db, api_key)

    return {"message": "API key revoked"}


# ---------------------------
# Rotate an API key
# ---------------------------
@router.post("/{key_id}/rotate")
def rotate_api_key(
    key_id: int,
    user: User = Depends(require_user),
    db: Session = Depends(get_db),
):
    api_key = (
        db.query(APIKey)
        .filter(APIKey.id == key_id, APIKey.user_id == user.id)
        .first()
    )

    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API key not found",
        )

    new_raw = APIKeyService.rotate_key(db, api_key)

    return {
        "api_key": new_raw,
        "message": "Store this new key securely. It will not be shown again."
    }
