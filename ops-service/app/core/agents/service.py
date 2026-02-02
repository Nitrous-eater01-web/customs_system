# Dummy run_all_agents for router compatibility
def run_all_agents():
    return []


# Placeholder for ideal agent engine
AGENTS = []


def run_sla_monitor():
    pass


def run_delay_detector():
    pass


def run_entry_checker():
    pass


def run_customs_alert():
    pass


def run_pickup_monitor():
    pass


def run_delivery_monitor():
    pass


def run_receiving_checker():
    pass


def run_damage_detector():
    pass


from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from sqlalchemy import text
from app.core.ai.engine import apply_rules
from app.core.agents.models import Agent, AgentRun, Action
from app.core.events import emit_event


class AgentService:
    """Service for managing agents and their operations."""

    def __init__(self, db: Session):
        self.db = db

    def create_agent(
        self, name: str, agent_type: str, config: Optional[Dict[str, Any]] = None
    ) -> Agent:
        """Create a new agent."""
        agent = Agent(name=name, type=agent_type, status="paused", config=config or {})
        self.db.add(agent)
        self.db.commit()
        self.db.refresh(agent)
        return agent

    def get_agent(self, agent_name: str) -> Optional[Agent]:
        """Get an agent by name."""
        return self.db.query(Agent).filter_by(name=agent_name).first()

    def update_agent_status(self, agent_id: int, status: str):
        """Update an agent's status and heartbeat."""
        agent = self.db.query(Agent).filter_by(id=agent_id).first()
        if agent:
            agent.status = status  # type: ignore
            agent.last_heartbeat = datetime.utcnow()  # type: ignore
            self.db.commit()

    def start_agent_run(self, agent_name: str) -> Optional[AgentRun]:
        """Start a new agent run."""
        agent = self.get_agent(agent_name)
        if not agent:
            return None

        run = AgentRun(
            agent_id=agent.id, started_at=datetime.utcnow(), status="running"
        )
        self.db.add(run)
        self.db.commit()
        self.db.refresh(run)
        return run

    def complete_agent_run(
        self,
        run_id: int,
        status: str,
        error_message: Optional[str] = None,
        meta: Optional[Dict[str, Any]] = None,
    ):
        """Complete an agent run."""
        run = self.db.query(AgentRun).filter_by(id=run_id).first()
        if run:
            run.finished_at = datetime.utcnow()  # type: ignore
            run.status = status  # type: ignore
            if error_message:
                # Apply AI rules to error messages
                processed_error = apply_rules(
                    context={"module": "agents", "task": "error_report"},
                    raw_output=error_message,
                )
                run.error_message = processed_error  # type: ignore
            if meta:
                run.meta = meta  # type: ignore
            self.db.commit()

    def create_action(
        self,
        action_type: str,
        payload: Dict[str, Any],
        created_by_agent_id: Optional[int] = None,
    ) -> Action:
        """Create a new action."""
        action = Action(
            type=action_type, payload=payload, created_by_agent_id=created_by_agent_id
        )
        self.db.add(action)
        self.db.commit()
        self.db.refresh(action)
        return action

    def get_pending_actions(self, limit: int = 100) -> List[Action]:
        """Get pending actions."""
        return self.db.query(Action).filter_by(status="pending").limit(limit).all()

    def process_action(
        self, action_id: int, success: bool, error_message: Optional[str] = None
    ):
        """Mark an action as processed."""
        action = self.db.query(Action).filter_by(id=action_id).first()
        if action:
            action.status = "processed" if success else "failed"  # type: ignore
            action.processed_at = datetime.utcnow()  # type: ignore
            if error_message:
                action.error_message = error_message  # type: ignore
            self.db.commit()

    def get_agent_status_summary(self) -> List[Dict[str, Any]]:
        """Get status summary for all agents with their last run."""
        agents = self.db.query(Agent).all()
        result = []

        for agent in agents:
            # Get the last run for this agent
            last_run = (
                self.db.query(AgentRun)
                .filter_by(agent_id=agent.id)
                .order_by(AgentRun.started_at.desc())
                .first()
            )

            result.append(
                {
                    "id": agent.id,
                    "name": agent.name,
                    "type": agent.type,
                    "status": agent.status,
                    "last_heartbeat": agent.last_heartbeat.isoformat() if agent.last_heartbeat else None,  # type: ignore
                    "config": agent.config,
                    "last_run": (
                        {
                            "id": last_run.id if last_run else None,
                            "started_at": (
                                last_run.started_at.isoformat() if last_run else None
                            ),
                            "finished_at": (
                                last_run.finished_at.isoformat() if last_run else None
                            ),
                            "status": last_run.status if last_run else None,
                            "error_message": (
                                last_run.error_message if last_run else None
                            ),
                            "meta": last_run.meta if last_run else None,
                        }
                        if last_run
                        else None
                    ),
                }
            )

        return result


class AgentRunner:
    """Runner for executing agent logic."""

    def __init__(self, db: Session):
        self.db = db
        self.service = AgentService(db)

    def run_agent(self, agent_name: str):
        """Run an agent with error handling and AI-processed reporting."""
        run = self.service.start_agent_run(agent_name)
        if not run:
            print(f"Agent {agent_name} not found")
            return

        try:
            # Update agent status to running
            self.service.update_agent_status(run.agent_id, "running")  # type: ignore

            # Execute agent logic based on type
            result = self._execute_agent_logic(agent_name)

            # Mark run as successful
            self.service.complete_agent_run(run.id, "success", meta=result)  # type: ignore

            # Update agent status
            self.service.update_agent_status(run.agent_id, "running")  # type: ignore

        except Exception as e:
            error_msg = f"Agent {agent_name} failed: {str(e)}"

            # Mark run as failed with AI-processed error message
            self.service.complete_agent_run(run.id, "error", error_message=error_msg)  # type: ignore

            # Update agent status to error
            self.service.update_agent_status(run.agent_id, "error")  # type: ignore

            print(f"Agent {agent_name} failed: {error_msg}")

    def _execute_agent_logic(self, agent_name: str) -> Dict[str, Any]:
        """Execute the specific logic for an agent."""
        if agent_name == "shipment_watcher":
            return self._run_shipment_watcher()
        elif agent_name == "sla_monitor":
            return self._run_sla_monitor()
        elif agent_name == "health_checker":
            return self._run_health_checker()
        elif agent_name == "document_extraction":
            return self._run_document_extraction()
        else:
            raise ValueError(f"Unknown agent: {agent_name}")

    def _run_shipment_watcher(self) -> Dict[str, Any]:
        """Watch for shipment anomalies and create actions."""
        from app.core.models.shipment import Shipment
        from datetime import datetime, timedelta

        # Find shipments that haven't been updated in 6+ hours
        cutoff = datetime.utcnow() - timedelta(hours=6)
        stale_shipments = (
            self.db.query(Shipment)
            .filter(Shipment.updated_at < cutoff)
            .filter(Shipment.status.in_(["created", "in_transit"]))
            .all()
        )

        actions_created = 0
        for shipment in stale_shipments:
            # Create an action to flag this shipment
            self.service.create_action(
                "flag_shipment",
                {
                    "shipment_id": shipment.id,
                    "reason": "no_update_6_hours",
                    "last_update": shipment.updated_at.isoformat(),
                },
            )
            actions_created += 1

        return {
            "actions_created": actions_created,
            "stale_shipments": len(stale_shipments),
        }

    def _run_sla_monitor(self) -> Dict[str, Any]:
        """Monitor SLA compliance and create escalation actions."""
        from app.core.automation.engine import automation_engine

        # Run automation checks
        results = automation_engine.evaluate_shipments(self.db)

        actions_created = 0
        for result in results:
            if "breach" in result.get("explanation", "").lower():
                # Create escalation action
                self.service.create_action(
                    "escalate_shipment",
                    {
                        "shipment_id": result["rule_name"].split()[
                            -1
                        ],  # Extract shipment ID from rule name
                        "severity": "breach",
                        "reason": result["explanation"],
                    },
                )
                actions_created += 1

        return {
            "automation_results": len(results),
            "escalations_created": actions_created,
        }

    def _run_health_checker(self) -> Dict[str, Any]:
        """Check system health and create maintenance actions."""
        # Check database connectivity
        db_healthy = True
        try:
            self.db.execute(text("SELECT 1"))
        except Exception:
            db_healthy = False

        # Check if automation engine is running
        automation_healthy = True
        try:
            from app.core.automation.engine import automation_engine

            # Just access the engine to see if it's available
            len(automation_engine.rules)
        except Exception:
            automation_healthy = False

        issues = []
        if not db_healthy:
            issues.append("database_unhealthy")
        if not automation_healthy:
            issues.append("automation_engine_unhealthy")

        if issues:
            # Create maintenance action
            self.service.create_action(
                "system_maintenance",
                {"issues": issues, "timestamp": datetime.utcnow().isoformat()},
            )

        return {
            "db_healthy": db_healthy,
            "automation_healthy": automation_healthy,
            "issues_found": len(issues),
        }

    def _run_document_extraction(self) -> Dict[str, Any]:
        """Process uploaded documents for field extraction."""
        from app.core.services.document_service import DocumentService

        service = DocumentService(self.db)

        # Find uploaded documents that haven't been processed
        from app.core.models.document import Document

        uploaded_docs = self.db.query(Document).filter_by(status="uploaded").all()

        processed_count = 0
        for doc in uploaded_docs:
            service.process_document(doc.id)  # type: ignore
            processed_count += 1

        return {"documents_processed": processed_count}
