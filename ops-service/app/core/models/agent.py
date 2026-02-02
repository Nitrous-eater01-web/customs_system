from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON
from ...db.base import Base

class Agent(Base):
    __tablename__ = "agents"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    type = Column(String(50), nullable=False)  # "document_extraction", etc.
    status = Column(String(50), default="running")  # running, paused, error
    config = Column(JSON, nullable=True)
    last_heartbeat = Column(DateTime, nullable=True)

class AgentRun(Base):
    __tablename__ = "agent_runs"

    id = Column(Integer, primary_key=True, index=True)
    agent_id = Column(Integer, nullable=False)
    started_at = Column(DateTime, default=datetime.utcnow)
    finished_at = Column(DateTime, nullable=True)
    status = Column(String(50), default="running")  # running, success, error
    error_message = Column(String(1024), nullable=True)
