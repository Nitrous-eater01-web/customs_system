from fastapi import Depends, HTTPException, status, Request
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.models.user import User
from app.core.services.api_key_service import APIKeyService
from app.core.models.api_key import APIKey


def extract_raw_key(request: Request) -> str:
    """
    Extract the raw API key from the Authorization header.
    Expected format: Authorization: Bearer <key>
    """
    auth = request.headers.get("Authorization")
    if not auth or not auth.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header",
        )
    return auth.split(" ", 1)[1]


def require_api_key(required_scopes: list[str] | None = None):
    """
    Dependency factory:
    - Validates API key
    - Enforces scopes
    - Injects current_api_key and current_user
    """

    def dependency(
        raw_key: str = Depends(extract_raw_key),
        db: Session = Depends(get_db),
    ) -> tuple[APIKey, User]:
        api_key = APIKeyService.validate_key(
            db=db,
            raw_key=raw_key,
            required_scopes=required_scopes,
        )

        if not api_key:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or unauthorized API key",
            )

        user = db.query(User).filter(User.id == api_key.user_id).first()

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="API key user not found",
            )

        return api_key, user

    return dependency
