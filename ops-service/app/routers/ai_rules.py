from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.ai.models import AIRule
from app.core.ai.schemas import AIRuleCreate, AIRuleUpdate, AIRuleOut
from app.core.ai.registry import RuleRegistry
from app.core.ai.engine import RuleEngine
from pydantic import BaseModel

router = APIRouter(tags=["AI Rules"])

class ProcessTextRequest(BaseModel):
    text: str

class ProcessTextResponse(BaseModel):
    original_text: str
    processed_text: str
    rules_applied: int

@router.get("/", response_model=list[AIRuleOut])
def list_rules(db: Session = Depends(get_db)):
    try:
        return db.query(AIRule).all()
    except Exception as e:
        print(f"Error in list_rules: {e}")
        return []

@router.post("/", response_model=AIRuleOut)
def create_rule(payload: AIRuleCreate, db: Session = Depends(get_db)):
    rule = AIRule(**payload.dict())
    db.add(rule)
    db.commit()
    db.refresh(rule)
    RuleRegistry.load()
    return rule

@router.put("/{rule_id}", response_model=AIRuleOut)
def update_rule(rule_id: int, payload: AIRuleUpdate, db: Session = Depends(get_db)):
    rule = db.query(AIRule).get(rule_id)
    for k, v in payload.dict(exclude_unset=True).items():
        setattr(rule, k, v)
    db.commit()
    db.refresh(rule)
    RuleRegistry.load()
    return rule

@router.delete("/{rule_id}")
def delete_rule(rule_id: int, db: Session = Depends(get_db)):
    rule = db.query(AIRule).get(rule_id)
    db.delete(rule)
    db.commit()
    RuleRegistry.load()
    return {"status": "deleted"}

@router.get("/test")
def test_endpoint():
    return {"message": "AI rules router is working"}