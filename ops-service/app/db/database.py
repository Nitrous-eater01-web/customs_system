from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy import text
from typing import TYPE_CHECKING

from .base import Base

# Use SQLite for development/testing
SQLALCHEMY_DATABASE_URL = "sqlite:///C:/Users/Vince Cucinella/Desktop/customs_system/ops_service.db"

engine = create_engine(SQLALCHEMY_DATABASE_URL, echo=False, future=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Import models so they register with Base.metadata
from ..core.models.user import User
from ..core.models.customer import Customer
from ..core.models.shipment import Shipment, ShipmentEvent
from ..core.models.document import Document, DocumentExtraction
if TYPE_CHECKING:
    from ..core.models.event import Event
    from ..core.models.api_key import APIKey
else:
    from ..core.models.event import Event
    from ..core.models.api_key import APIKey
# from app.core.ai.models import AIRule, BrandVoice

# ============================================================
# ADD THIS — REQUIRED BY auth.py AND ALL ROUTERS
# ============================================================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
        
from sqlalchemy import text

def get_shipments_last_update(db):
    query = """
        SELECT s.id, MAX(e.created_at) AS last_update
        FROM shipments s
        LEFT JOIN events e ON e.entity_id = s.id AND e.entity_type = 'shipment'
        GROUP BY s.id
    """
    result = db.execute(text(query))
    return result.fetchall()
