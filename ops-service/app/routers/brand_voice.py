from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.ai.models import BrandVoice
from app.core.ai.schemas import BrandVoiceCreate, BrandVoiceUpdate, BrandVoiceOut
from app.core.ai.registry import RuleRegistry

router = APIRouter(tags=["Brand Voice"])

@router.get("/", response_model=BrandVoiceOut)
def get_voice(db: Session = Depends(get_db)):
    return db.query(BrandVoice).first()

@router.post("/", response_model=BrandVoiceOut)
def create_voice(payload: BrandVoiceCreate, db: Session = Depends(get_db)):
    voice = BrandVoice(**payload.dict())
    db.add(voice)
    db.commit()
    db.refresh(voice)
    RuleRegistry.load()
    return voice

@router.put("/{voice_id}", response_model=BrandVoiceOut)
def update_voice(voice_id: int, payload: BrandVoiceUpdate, db: Session = Depends(get_db)):
    voice = db.query(BrandVoice).get(voice_id)
    for k, v in payload.dict(exclude_unset=True).items():
        setattr(voice, k, v)
    db.commit()
    db.refresh(voice)
    RuleRegistry.load()
    return voice