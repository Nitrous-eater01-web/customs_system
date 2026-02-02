from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.database import get_db
from app.core.services.user_service import UserService

router = APIRouter(prefix="/api/auth", tags=["auth"])

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
def login(body: LoginRequest, response: Response, db: Session = Depends(get_db)):
    try:
        service = UserService(db)
        user = service.authenticate(body.email, body.password)
        if not user:
            raise HTTPException(status_code=401, detail="Invalid credentials")

        session_token = user.email
        response.set_cookie(
            key="session",
            value=session_token,
            httponly=True,
            samesite="lax",
            secure=False
        )
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")

@router.post("/logout")
def logout(response: Response):
    response.delete_cookie("session")
    return {"status": "ok"}
