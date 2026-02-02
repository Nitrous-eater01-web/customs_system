from sqlalchemy.orm import Session
from app.core.models.customer import Customer


class CustomerRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, customer_id: int) -> Customer | None:
        return self.db.query(Customer).filter(Customer.id == customer_id).first()

    def get_by_reference(self, reference_code: str) -> Customer | None:
        return self.db.query(Customer).filter(Customer.reference_code == reference_code).first()

    def list(self, skip: int = 0, limit: int = 100) -> list[Customer]:
        return self.db.query(Customer).offset(skip).limit(limit).all()

    def create(
        self,
        name: str,
        reference_code: str | None = None,
        contact_email: str | None = None,
        contact_phone: str | None = None,
    ) -> Customer:
        customer = Customer(
            name=name,
            reference_code=reference_code,
            contact_email=contact_email,
            contact_phone=contact_phone,
        )
        self.db.add(customer)
        self.db.commit()
        self.db.refresh(customer)
        return customer
