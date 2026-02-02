from datetime import datetime, timezone
from sqlalchemy import Column, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from ...db.base import Base


class APIKeyRateLimit(Base):
    __tablename__ = "api_key_rate_limits"

    id = Column(Integer, primary_key=True, index=True)
    api_key_id = Column(Integer, ForeignKey("api_keys.id"), nullable=False)
    window_start = Column(DateTime(timezone=True), nullable=True)
    request_count = Column(Integer, nullable=False, default=0)
    limit = Column(Integer, nullable=False, default=1000)

    api_key = relationship("APIKey", back_populates="rate_limit")
