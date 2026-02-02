from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import SessionLocal
from app.core.repositories.customer_repository import CustomerRepository
from app.core.models.customer import Customer
from pydantic import BaseModel


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_repo(db: Session = Depends(get_db)) -> CustomerRepository:
    return CustomerRepository(db)


class CustomerCreate(BaseModel):
    name: str
    reference_code: str | None = None
    contact_email: str | None = None
    contact_phone: str | None = None


class CustomerRead(BaseModel):
    id: int
    name: str
    reference_code: str | None
    contact_email: str | None
    contact_phone: str | None

    class Config:
        from_attributes = True


def create_customer(payload: CustomerCreate, repo: CustomerRepository = Depends(get_repo)) -> CustomerRead:
    if payload.reference_code and repo.get_by_reference(payload.reference_code):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Reference code already exists")
    customer = repo.create(
        name=payload.name,
        reference_code=payload.reference_code,
        contact_email=payload.contact_email,
        contact_phone=payload.contact_phone,
    )
    return CustomerRead.model_validate(customer)


def get_customer(customer_id: int, repo: CustomerRepository = Depends(get_repo)) -> CustomerRead:
    customer = repo.get(customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")
    return CustomerRead.model_validate(customer)


def list_customers(skip: int = 0, limit: int = 100, repo: CustomerRepository = Depends(get_repo)) -> list[CustomerRead]:
    return [CustomerRead.model_validate(c) for c in repo.list(skip=skip, limit=limit)]
