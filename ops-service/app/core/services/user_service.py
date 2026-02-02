from sqlalchemy.orm import Session
from passlib.context import CryptContext
from app.core.models.user import User

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")

class UserService:
    def __init__(self, db: Session):
        self.db = db

    def create_user(self, email: str, full_name: str, password: str):
        hashed = pwd.hash(password)
        user = User(
            email=email,
            full_name=full_name,
            password_hash=hashed,
            is_active=True
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def authenticate(self, email: str, password: str):
        user = (
            self.db.query(User)
            .filter(User.email == email)
            .first()
        )
        if not user:
            return None
        if not pwd.verify(password, user.password_hash):
            return None
        return user

    def get_user_by_email(self, email: str):
        return (
            self.db.query(User)
            .filter(User.email == email)
            .first()
        )
