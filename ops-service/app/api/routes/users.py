from fastapi import APIRouter, Depends
from app.api.controllers import users as controller
from app.api.controllers.users import UserCreate, UserRead

router = APIRouter(tags=["users"])


@router.post("/", response_model=UserRead)
def create_user(payload: UserCreate, result=Depends(controller.create_user)):
    return result


@router.get("/", response_model=list[UserRead])
def list_users(result=Depends(controller.list_users)):
    return result


@router.get("/{user_id}", response_model=UserRead)
def get_user(user_id: int, result=Depends(controller.get_user)):
    return result
