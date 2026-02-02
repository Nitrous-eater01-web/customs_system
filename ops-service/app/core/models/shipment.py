from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    Text,
)
from sqlalchemy.orm import relationship
from ...db.base import Base


class Shipment(Base):
    mode = Column(String(50), nullable=True)  # e.g., 'air', 'ocean', 'truck', etc.
    # Warehouse-specific fields
    # Dashboard-related fields
    delay_risk = Column(String(50), nullable=True)  # e.g., 'low', 'medium', 'high'
    sla_status = Column(String(50), nullable=True)  # e.g., 'met', 'breach'
    customs_status = Column(String(50), nullable=True)  # e.g., 'clear', 'hold'
    missing_docs = Column(Integer, nullable=True, default=0)  # 0 = no, 1 = yes
    receiving_date = Column(DateTime, nullable=True)
    receiving_status = Column(String(100), nullable=True)
    receiving_notes = Column(Text, nullable=True)
    received_by = Column(String(255), nullable=True)
    putaway_status = Column(String(100), nullable=True)
    putaway_location = Column(String(255), nullable=True)
    putaway_date = Column(DateTime, nullable=True)
    inventory_movements = Column(Text, nullable=True)  # Store as JSON or comma-separated
    damage_report = Column(Text, nullable=True)
    warehouse_tasks = Column(Text, nullable=True)      # Store as JSON or comma-separated

    __tablename__ = "shipments"

    id = Column(Integer, primary_key=True, index=True)
    external_reference = Column(String(255), unique=True, index=True)
    status = Column(String(50), nullable=False, default="created")
    origin = Column(String(255), nullable=False)
    destination = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    owner_id = Column(Integer, ForeignKey("users.id"))
    customer_id = Column(Integer, ForeignKey("customers.id"))

    # Brokerage-specific fields
    entry_number = Column(String(100), nullable=True)
    entry_date = Column(DateTime, nullable=True)
    port_of_entry = Column(String(100), nullable=True)
    hts_codes = Column(Text, nullable=True)  # Store as comma-separated string or JSON
    broker_reference = Column(String(100), nullable=True)
    duty_amount = Column(Integer, nullable=True)
    tax_amount = Column(Integer, nullable=True)
    customs_value = Column(Integer, nullable=True)
    country_of_origin = Column(String(100), nullable=True)
    country_of_export = Column(String(100), nullable=True)
    bond_type = Column(String(100), nullable=True)
    filer_code = Column(String(100), nullable=True)

    # Domestic-specific fields
    pickup_date = Column(DateTime, nullable=True)
    pickup_location = Column(String(255), nullable=True)
    pickup_contact = Column(String(255), nullable=True)
    pickup_status = Column(String(100), nullable=True)
    delivery_date = Column(DateTime, nullable=True)
    delivery_location = Column(String(255), nullable=True)
    delivery_contact = Column(String(255), nullable=True)
    delivery_status = Column(String(100), nullable=True)
    carrier = Column(String(255), nullable=True)
    driver_name = Column(String(255), nullable=True)
    driver_phone = Column(String(100), nullable=True)
    pod_time = Column(DateTime, nullable=True)
    pod_name = Column(String(255), nullable=True)
    pod_notes = Column(Text, nullable=True)
    domestic_routing_legs = Column(Text, nullable=True)  # Store as JSON or comma-separated
    domestic_exceptions = Column(Text, nullable=True)    # Store as JSON or comma-separated

    owner = relationship("User", back_populates="shipments")
    customer = relationship("Customer", back_populates="shipments")
    events = relationship("ShipmentEvent", back_populates="shipment", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="shipment", cascade="all, delete-orphan")


class ShipmentEvent(Base):
    __tablename__ = "shipment_events"

    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    event_type = Column(String(100), nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    shipment = relationship("Shipment", back_populates="events")
