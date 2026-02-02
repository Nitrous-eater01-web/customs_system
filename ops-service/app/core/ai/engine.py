from app.core.ai.registry import RuleRegistry
from app.core.ai.evaluator import evaluate_rules

class RuleEngine:
    def apply_rules(self, text: str) -> str:
        rules = RuleRegistry.get_rules()
        brand_voice = RuleRegistry.get_brand_voice()
        return evaluate_rules(text, {}, rules, brand_voice)

def apply_rules(context, raw_output):
    # Ensure registry is loaded
    if not RuleRegistry.rules:
        RuleRegistry.load()
    
    rules = RuleRegistry.get_rules()
    brand_voice = RuleRegistry.get_brand_voice()
    return evaluate_rules(raw_output, context, rules, brand_voice)