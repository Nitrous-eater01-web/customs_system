from pydantic import BaseModel
from typing import Optional, Any
from enum import Enum


class RuleCategory(str, Enum):
    TONE = "tone"
    VOCABULARY = "vocabulary"
    REASONING = "reasoning"
    FORMATTING = "formatting"
    SAFETY = "safety"
    ESCALATION = "escalation"


class AIRuleBase(BaseModel):
    name: str
    category: RuleCategory
    condition: Optional[dict] = None
    action: dict
    enabled: bool = True


class AIRuleCreate(AIRuleBase):
    pass


class AIRuleUpdate(BaseModel):
    name: Optional[str]
    category: Optional[RuleCategory]
    condition: Optional[dict]
    action: Optional[dict]
    enabled: Optional[bool]


class AIRuleOut(AIRuleBase):
    id: int

    class Config:
        orm_mode = True


class BrandVoiceBase(BaseModel):
    tone: str
    vocabulary: Optional[dict] = None
    style: Optional[dict] = None
    persona: Optional[dict] = None
    enabled: bool = True


class BrandVoiceCreate(BrandVoiceBase):
    pass


class BrandVoiceUpdate(BaseModel):
    tone: Optional[str]
    vocabulary: Optional[dict]
    style: Optional[dict]
    persona: Optional[dict]
    enabled: Optional[bool]


class BrandVoiceOut(BrandVoiceBase):
    id: int

    class Config:
        orm_mode = True


class ProcessWithAIRuleRequest(BaseModel):
    rule_id: int
    data: dict


class ProcessWithAIRuleResponse(BaseModel):
    success: bool
    result: dict
    applied_actions: list = []


class ApplyBrandVoiceRequest(BaseModel):
    brand_voice_id: int
    content: str
    content_type: str


class ApplyBrandVoiceResponse(BaseModel):
    success: bool
    processed_content: str
    applied_rules: list = []