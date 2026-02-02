from fastapi import APIRouter

router = APIRouter()


@router.get("/api/search")
def search(q: str):
    return {"query": q, "results": []}
