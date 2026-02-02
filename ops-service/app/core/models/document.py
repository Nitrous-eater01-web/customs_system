from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    Float,
    JSON,
)
from sqlalchemy.orm import relationship
from ...db.base import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    type = Column(String(100), nullable=False)  # invoice, BOL, email, etc.
    storage_ref = Column(String(500), nullable=False)  # path, blob id, etc.
    status = Column(String(50), nullable=False, default="uploaded")  # uploaded, processed, failed
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    processed_at = Column(DateTime, nullable=True)

    shipment = relationship("Shipment", back_populates="documents")
    extractions = relationship("DocumentExtraction", back_populates="document", cascade="all, delete-orphan")


class DocumentExtraction(Base):
    __tablename__ = "document_extractions"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    key = Column(String(255), nullable=False)  # e.g. invoice_number, port_of_loading
    value = Column(String(500), nullable=False)
    confidence = Column(Float, nullable=False)
    meta = Column(JSON, nullable=True)  # additional metadata

    document = relationship("Document", back_populates="extractions")