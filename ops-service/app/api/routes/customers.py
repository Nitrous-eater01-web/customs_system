from fastapi import APIRouter, Depends
from app.api.controllers import customers as controller
from app.api.controllers.customers import CustomerCreate, CustomerRead

router = APIRouter(tags=["customers"])


@router.post("/", response_model=CustomerRead)
def create_customer(payload: CustomerCreate, result=Depends(controller.create_customer)):
    return result


@router.get("/", response_model=list[CustomerRead])
def list_customers(result=Depends(controller.list_customers)):
    return result


@router.get("/{customer_id}", response_model=CustomerRead)
def get_customer(customer_id: int, result=Depends(controller.get_customer)):
    return result
