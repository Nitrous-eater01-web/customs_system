from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.core.ai.engine import apply_rules
from app.core.events import emit_event
from app.db.database import get_shipments_last_update


class AutomationRule:
    """Represents an automation rule that can be evaluated and executed."""

    def __init__(self, name: str, condition_func, action_func, explanation_template: str):
        self.name = name
        self.condition_func = condition_func
        self.action_func = action_func
        self.explanation_template = explanation_template

    def evaluate(self, context: Dict[str, Any]) -> bool:
        """Evaluate if this rule should fire based on the context."""
        return self.condition_func(context)

    def execute(self, context: Dict[str, Any], db: Session) -> Dict[str, Any]:
        """Execute the rule's action and return the result."""
        # Perform the action
        action_result = self.action_func(context, db)

        # Generate AI-processed explanation
        raw_explanation = self.explanation_template.format(**context)

        final_explanation = apply_rules(
            context={"module": "automation", "task": "rule_explanation"},
            raw_output=raw_explanation,
        )

        return {
            "action": action_result,
            "explanation": final_explanation,
            "rule_name": self.name,
            "timestamp": datetime.utcnow().isoformat(),
        }


class AutomationEngine:
    """Central automation engine that manages and executes automation rules."""

    def __init__(self):
        self.rules: List[AutomationRule] = []
        self._load_default_rules()

    def _load_default_rules(self):
        """Load the default automation rules."""

        # SLA Warning Rule
        def sla_warning_condition(context: Dict[str, Any]) -> bool:
            hours_since_update = context.get('hours_since_update', 0)
            return hours_since_update >= 4

        def sla_warning_action(context: Dict[str, Any], db: Session):
            emit_event(
                db=db,
                entity_type="shipment",
                entity_id=context["shipment_id"],
                event_type="sla_warning",
                payload={
                    "shipment_id": context["shipment_id"],
                    "hours_since_update": context["hours_since_update"],
                    "rule": "sla_warning",
                    "severity": "warning"
                }
            )
            return {"type": "notification", "level": "warning"}

        self.rules.append(AutomationRule(
            name="SLA Warning (4+ hours)",
            condition_func=sla_warning_condition,
            action_func=sla_warning_action,
            explanation_template="Shipment {shipment_id} has not received an update in {hours_since_update:.1f} hours, triggering an SLA warning notification."
        ))

        # SLA Breach Rule
        def sla_breach_condition(context: Dict[str, Any]) -> bool:
            hours_since_update = context.get('hours_since_update', 0)
            return hours_since_update >= 12

        def sla_breach_action(context: Dict[str, Any], db: Session):
            emit_event(
                db=db,
                entity_type="shipment",
                entity_id=context["shipment_id"],
                event_type="sla_breach",
                payload={
                    "shipment_id": context["shipment_id"],
                    "hours_since_update": context["hours_since_update"],
                    "rule": "sla_breach",
                    "severity": "breach"
                }
            )
            return {"type": "escalation", "level": "critical"}

        self.rules.append(AutomationRule(
            name="SLA Breach (12+ hours)",
            condition_func=sla_breach_condition,
            action_func=sla_breach_action,
            explanation_template="Shipment {shipment_id} has exceeded the critical SLA threshold with {hours_since_update:.1f} hours since last update, requiring immediate escalation."
        ))

        # High Priority Shipment Alert
        def high_priority_condition(context: Dict[str, Any]) -> bool:
            return context.get('priority', '').lower() == 'high' and context.get('status') == 'delayed'

        def high_priority_action(context: Dict[str, Any], db: Session):
            emit_event(
                db=db,
                entity_type="shipment",
                entity_id=context["shipment_id"],
                event_type="priority_alert",
                payload={
                    "shipment_id": context["shipment_id"],
                    "priority": context["priority"],
                    "status": context["status"],
                    "rule": "high_priority_delay"
                }
            )
            return {"type": "alert", "priority": "high"}

        self.rules.append(AutomationRule(
            name="High Priority Delay Alert",
            condition_func=high_priority_condition,
            action_func=high_priority_action,
            explanation_template="High-priority shipment {shipment_id} is currently delayed, requiring immediate attention and potential resource allocation."
        ))

        # Document-based rule: Flag shipments with high-value cargo from certain ports
        def high_value_port_condition(context: Dict[str, Any]) -> bool:
            document_fields = context.get('document_fields', {})
            port_of_loading = document_fields.get('port_of_loading', '').upper()
            total_amount = document_fields.get('total_amount', '0')
            try:
                amount = float(total_amount.replace('$', '').replace(',', ''))
                return port_of_loading in ['LAX', 'JFK', 'ORD'] and amount > 5000
            except ValueError:
                return False

        def high_value_port_action(context: Dict[str, Any], db: Session):
            emit_event(
                db=db,
                entity_type="shipment",
                entity_id=context["shipment_id"],
                event_type="high_value_shipment",
                payload={
                    "shipment_id": context["shipment_id"],
                    "port_of_loading": context["document_fields"].get("port_of_loading"),
                    "total_amount": context["document_fields"].get("total_amount"),
                    "rule": "high_value_port"
                }
            )
            return {"type": "flag", "reason": "high_value_from_key_port"}

        self.rules.append(AutomationRule(
            name="High Value Shipment from Key Ports",
            condition_func=high_value_port_condition,
            action_func=high_value_port_action,
            explanation_template="Shipment {shipment_id} contains high-value cargo (over $5,000) originating from a key port, warranting enhanced monitoring and security protocols."
        ))

    def add_rule(self, rule: AutomationRule):
        """Add a custom automation rule."""
        self.rules.append(rule)

    def evaluate_shipments(self, db: Session) -> List[Dict[str, Any]]:
        """Evaluate all automation rules against current shipments."""
        results = []

        # Get shipment data
        shipments_data = get_shipments_last_update(db)
        now = datetime.now().replace(tzinfo=None)  # Make naive for comparison

        for shipment_data in shipments_data:
            # Handle different data formats
            if isinstance(shipment_data, dict):
                shipment_id = shipment_data["id"]  # type: ignore
                last_update = shipment_data["last_update"]  # type: ignore
            else:
                shipment_id = shipment_data.id
                last_update = shipment_data.last_update

            if last_update is None:
                continue

            # Parse last_update if it's a string
            if isinstance(last_update, str):
                try:
                    last_update = datetime.fromisoformat(last_update.replace('Z', '+00:00'))
                except ValueError:
                    continue  # Skip if we can't parse the date

            # Ensure timezone handling
            if hasattr(last_update, 'tzinfo') and last_update.tzinfo is not None:
                last_update = last_update.replace(tzinfo=None)

            hours_since_update = (now - last_update).total_seconds() / 3600

            # Get document extractions for this shipment
            from app.core.models.document import DocumentExtraction
            extractions = db.query(DocumentExtraction).join(DocumentExtraction.document).filter(
                DocumentExtraction.document.has(shipment_id=shipment_id)
            ).all()
            
            document_fields = {ext.key: ext.value for ext in extractions}

            # Create evaluation context
            context = {
                "shipment_id": shipment_id,
                "hours_since_update": hours_since_update,
                "last_update": last_update.isoformat() if last_update else None,
                "document_fields": document_fields,
            }

            # Evaluate all rules
            for rule in self.rules:
                if rule.evaluate(context):
                    result = rule.execute(context, db)
                    results.append(result)

        return results

    def run_rule_by_name(self, rule_name: str, context: Dict[str, Any], db: Session) -> Optional[Dict[str, Any]]:
        """Execute a specific rule by name with the given context."""
        for rule in self.rules:
            if rule.name == rule_name:
                if rule.evaluate(context):
                    return rule.execute(context, db)
                else:
                    return {
                        "action": None,
                        "explanation": apply_rules(
                            context={"module": "automation", "task": "rule_explanation"},
                            raw_output=f"Rule '{rule_name}' was evaluated but conditions were not met."
                        ),
                        "rule_name": rule_name,
                        "timestamp": datetime.utcnow().isoformat(),
                    }
        return None


# Global automation engine instance
automation_engine = AutomationEngine()