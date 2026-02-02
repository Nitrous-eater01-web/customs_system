import secrets
import hashlib
from datetime import datetime
from typing import List, Optional

from sqlalchemy.orm import Session

from app.core.models.api_key import APIKey
from app.core.models.user import User


class APIKeyService:
    """
    Core logic for creating, validating, revoking, and rotating API keys.
    """

    @staticmethod
    def _hash_key(raw_key: str) -> str:
        """
        Hash the raw API key using SHA-256.
        """
        return hashlib.sha256(raw_key.encode("utf-8")).hexdigest()

    @staticmethod
    def generate_raw_key() -> str:
        """
        Generate a secure random API key.
        """
        return secrets.token_urlsafe(32)

    @classmethod
    def create_api_key(
        cls,
        db: Session,
        user: User,
        scopes: List[str],
    ) -> str:
        """
        Create a new API key for a user.
        Returns the *raw* key (only shown once).
        """
        raw_key = cls.generate_raw_key()
        hashed = cls._hash_key(raw_key)

        api_key = APIKey(
            user_id=user.id,
            hashed_key=hashed,
            scopes=scopes,
            created_at=datetime.utcnow(),
        )

        db.add(api_key)
        db.commit()
        db.refresh(api_key)

        return raw_key  # Only returned once

    @classmethod
    def validate_key(
        cls,
        db: Session,
        raw_key: str,
        required_scopes: Optional[List[str]] = None,
    ) -> Optional[APIKey]:
        """
        Validate an incoming API key.
        - Hashes the raw key
        - Looks up the stored hash
        - Checks revocation
        - Checks scopes
        - Updates last_used_at
        """
        hashed = cls._hash_key(raw_key)

        api_key = (
            db.query(APIKey)
            .filter(APIKey.hashed_key == hashed)
            .first()
        )

        if not api_key:
            return None

        if api_key.revoked_at is not None:
            return None

        if required_scopes:
            if not all(scope in api_key.scopes for scope in required_scopes):
                return None

        # Update usage timestamp
        api_key.last_used_at = datetime.utcnow()
        db.commit()

        return api_key

    @staticmethod
    def revoke_key(db: Session, api_key: APIKey) -> None:
        """
        Soft-revoke an API key.
        """
        api_key.revoked_at = datetime.utcnow()
        db.commit()

    @classmethod
    def rotate_key(cls, db: Session, api_key: APIKey) -> str:
        """
        Rotate an API key:
        - Revoke the old one
        - Issue a new one
        """
        api_key.revoked_at = datetime.utcnow()

        new_raw = cls.generate_raw_key()
        new_hashed = cls._hash_key(new_raw)

        new_key = APIKey(
            user_id=api_key.user_id,
            hashed_key=new_hashed,
            scopes=api_key.scopes,
            created_at=datetime.utcnow(),
        )

        db.add(new_key)
        db.commit()
        db.refresh(new_key)

        return new_raw
