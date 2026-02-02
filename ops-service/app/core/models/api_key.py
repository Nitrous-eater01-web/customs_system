from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship

from ...db.base import Base
from .api_key_usage import APIKeyUsage
from .api_key_rate_limit import APIKeyRateLimit

class APIKey(Base):
    __tablename__ = "api_keys"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    hashed_key = Column(String(255), nullable=False)
    scopes = Column(JSON, nullable=False, default=list)

    created_at = Column(DateTime, default=datetime.utcnow)
    last_used_at = Column(DateTime, nullable=True)
    revoked_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="api_keys")

    usage_logs = relationship(
        APIKeyUsage,
        back_populates="api_key",
        cascade="all, delete-orphan"
    )

    rate_limit = relationship(
        APIKeyRateLimit,
        back_populates="api_key",
        uselist=False,
        cascade="all, delete-orphan"
    )

