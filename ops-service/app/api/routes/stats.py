from fastapi import APIRouter
from app.db.database import database

router = APIRouter()


# ---------------------------------------------------------
# TOTAL EVENT STATS + EVENTS BY TYPE
# ---------------------------------------------------------
@router.get("/stats")
async def event_stats():
    total_events = await database.fetch_val(
        "SELECT COUNT(*) FROM events"
    )

    by_type = await database.fetch_all(
        """
        SELECT event_type, COUNT(*) AS count
        FROM events
        GROUP BY event_type
        ORDER BY count DESC
        """
    )

    return {
        "total_events": total_events,
        "by_type": by_type
    }


# ---------------------------------------------------------
# SLA WARNING + BREACH COUNTS
# ---------------------------------------------------------
@router.get("/stats/sla")
async def sla_stats():
    warnings = await database.fetch_val(
        "SELECT COUNT(*) FROM events WHERE event_type = 'sla_warning'"
    )

    breaches = await database.fetch_val(
        "SELECT COUNT(*) FROM events WHERE event_type = 'sla_breach'"
    )

    return {
        "warnings": warnings,
        "breaches": breaches
    }
