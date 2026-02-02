from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum, JSON
from app.db.base import Base
from app.core.ai.schemas import RuleCategory


class AIRule(Base):
    __tablename__ = "ai_rules"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    category = Column(Enum(RuleCategory), nullable=False)
    condition = Column(JSON, nullable=True)
    action = Column(JSON, nullable=False)
    enabled = Column(Boolean, default=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class BrandVoice(Base):
    __tablename__ = "brand_voices"

    id = Column(Integer, primary_key=True, index=True)
    tone = Column(String(255), nullable=False)
    vocabulary = Column(JSON, nullable=True)
    style = Column(JSON, nullable=True)
    persona = Column(JSON, nullable=True)
    enabled = Column(Boolean, default=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)