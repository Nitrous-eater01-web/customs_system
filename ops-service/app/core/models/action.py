from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON
from ...db.base import Base

class Action(Base):
    __tablename__ = "actions"

    id = Column(Integer, primary_key=True, index=True)
    type = Column(String(100), nullable=False)  # "flag_shipment", "notify", etc.
    payload = Column(JSON, nullable=False)
    status = Column(String(50), default="pending")  # pending, processed, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    processed_at = Column(DateTime, nullable=True)
