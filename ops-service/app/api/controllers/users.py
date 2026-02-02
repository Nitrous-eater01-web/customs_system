from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import SessionLocal
from app.core.repositories.user_repository import UserRepository
from app.core.models.user import User
from pydantic import BaseModel


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_repo(db: Session = Depends(get_db)) -> UserRepository:
    return UserRepository(db)


class UserCreate(BaseModel):
    email: str
    full_name: str


class UserRead(BaseModel):
    id: int
    email: str
    full_name: str
    is_active: bool

    class Config:
        from_attributes = True


def create_user(payload: UserCreate, repo: UserRepository = Depends(get_repo)) -> UserRead:
    if repo.get_by_email(payload.email):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already exists")
    user = repo.create(email=payload.email, full_name=payload.full_name)
    return UserRead.model_validate(user)


def get_user(user_id: int, repo: UserRepository = Depends(get_repo)) -> UserRead:
    user = repo.get(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return UserRead.model_validate(user)


def list_users(skip: int = 0, limit: int = 100, repo: UserRepository = Depends(get_repo)) -> list[UserRead]:
    return [UserRead.model_validate(u) for u in repo.list(skip=skip, limit=limit)]
