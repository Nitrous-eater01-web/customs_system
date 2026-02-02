from app.db.database import SessionLocal
from app.core.ai.models import AIRule, BrandVoice

class RuleRegistry:
    rules = []
    brand_voice = None

    @classmethod
    def load(cls):
        try:
            db = SessionLocal()
            try:
                cls.rules = db.query(AIRule).filter(AIRule.enabled == True).all()
                cls.brand_voice = db.query(BrandVoice).filter(BrandVoice.enabled == True).first()
            finally:
                db.close()
        except Exception as e:
            print(f"Warning: Could not load AI registry from database: {e}")
            cls.rules = []
            cls.brand_voice = None

    @classmethod
    def get_rules(cls):
        return cls.rules

    @classmethod
    def get_brand_voice(cls):
        return cls.brand_voice