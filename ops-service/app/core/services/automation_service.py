from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.core.automation.engine import automation_engine


class AutomationService:
    """Service layer for automation operations."""

    def __init__(self, db: Session):
        self.db = db

    def run_shipment_checks(self) -> List[Dict[str, Any]]:
        """Run all automation checks on shipments and return results."""
        return automation_engine.evaluate_shipments(self.db)

    def run_specific_rule(self, rule_name: str, context: Dict[str, Any]) -> Dict[str, Any] | None:
        """Execute a specific automation rule."""
        return automation_engine.run_rule_by_name(rule_name, context, self.db)

    def get_available_rules(self) -> List[str]:
        """Get list of available automation rule names."""
        return [rule.name for rule in automation_engine.rules]

    def get_rule_details(self, rule_name: str) -> Dict[str, Any] | None:
        """Get details about a specific rule."""
        for rule in automation_engine.rules:
            if rule.name == rule_name:
                return {
                    "name": rule.name,
                    "explanation_template": rule.explanation_template,
                }
        return None