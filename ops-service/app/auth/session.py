from fastapi import Request, HTTPException, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.services.user_service import UserService

def require_user(request: Request, db: Session = Depends(get_db)):
    session_token = request.cookies.get("session")
    if not session_token:
        raise HTTPException(status_code=401, detail="Unauthorized")

    service = UserService(db)
    user = service.get_user_by_email(session_token)

    if not user:
        raise HTTPException(status_code=401, detail="Invalid session")

    return user
