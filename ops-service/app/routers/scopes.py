from fastapi import APIRouter
from app.auth.scopes import SCOPE_CATALOG

router = APIRouter(prefix="/scopes", tags=["Scopes"])

@router.get("/")
def list_scopes():
    return SCOPE_CATALOG
