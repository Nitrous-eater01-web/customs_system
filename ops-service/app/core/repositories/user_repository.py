from sqlalchemy.orm import Session
from app.core.models.user import User


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, user_id: int) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()

    def get_by_email(self, email: str) -> User | None:
        return self.db.query(User).filter(User.email == email).first()

    def list(self, skip: int = 0, limit: int = 100) -> list[User]:
        return self.db.query(User).offset(skip).limit(limit).all()

    def create(self, email: str, full_name: str) -> User:
        user = User(
             email=email,
             full_name=full_name,
             password_hash="$2b$12$examplehashfortestingonly",  # default hash
             
             is_active=True
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user








