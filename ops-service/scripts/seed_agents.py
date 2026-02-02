from app.db.database import SessionLocal
from app.core.agents.service import AgentService

def seed_agents():
    """Create initial agents in the database."""
    db = SessionLocal()
    service = AgentService(db)

    # Create shipment watcher agent
    service.create_agent(
        name="shipment_watcher",
        agent_type="watcher",
        config={
            "check_interval_minutes": 30,
            "stale_threshold_hours": 6,
            "target_statuses": ["created", "in_transit"]
        }
    )

    # Create SLA monitor agent
    service.create_agent(
        name="sla_monitor",
        agent_type="monitor",
        config={
            "check_interval_minutes": 15,
            "escalation_threshold_hours": 12
        }
    )

    # Create health checker agent
    service.create_agent(
        name="health_checker",
        agent_type="monitor",
        config={
            "check_interval_minutes": 60,
            "components": ["database", "automation_engine", "api_endpoints"]
        }
    )

    print("✅ Created 3 initial agents")
    db.close()

if __name__ == "__main__":
    seed_agents()