
import requests
import re
import os

BASE = "http://127.0.0.1:8001"   # IDEAL: backend running on 8001

# -------------------------------
# Helper Functions
# -------------------------------

def check_endpoint(path):
    try:
        r = requests.get(BASE + path)
        return r.status_code
    except Exception as e:
        return f"ERROR: {e}"

def check_file(path, patterns):
    missing = []
    if not os.path.exists(path):
        return ["FILE NOT FOUND"]
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()
        for p in patterns:
            if not re.search(p, content):
                missing.append(p)
    return missing

# -------------------------------
# 1. BACKEND ENDPOINT CHECKS
# -------------------------------

print("\n=== BACKEND ENDPOINT CHECKS ===")

endpoints = [
    "/api/dashboard",
    "/api/shipments/1/ai-summary",
    "/api/shipments/1/timeline",
    "/api/search?q=test"
]

for ep in endpoints:
    print(f"{ep}: {check_endpoint(ep)}")

# -------------------------------
# 2. FRONTEND HTML CHECKS
# -------------------------------

print("\n=== FRONTEND HTML CHECKS ===")

html_patterns = [
    r"id=\"dashboard-panel\"",
    r"id=\"shipment-master-summary-panel\"",
    r"id=\"shipment-timeline-panel\"",
    r"id=\"kpi-ops\"",
    r"id=\"kpi-brokerage\"",
    r"id=\"kpi-domestic\"",
    r"id=\"kpi-warehouse\"",
    r"id=\"dashboard-alerts\"",
    r"id=\"dashboard-ai-briefing\"",
    r"id=\"dashboard-agents\"",
    r"id=\"ops-agents\"",
    r"id=\"b-agents\"",
    r"id=\"d-agents\"",
    r"id=\"w-agents\""
]

missing_html = check_file("templates/index.html", html_patterns)
print("Missing HTML:", missing_html)

# -------------------------------
# 3. FRONTEND JS CHECKS
# -------------------------------

print("\n=== FRONTEND JS CHECKS ===")

js_patterns = [
    r"function openDashboard",
    r"function openMasterSummary",
    r"function openUnifiedTimeline",
    r"function renderDashboardKPIs",
    r"function renderDashboardAlerts",
    r"function renderDashboardAIBriefing",
    r"function renderDashboardAgents",
    r"function renderUnifiedTimeline",
    r"function renderMasterSummary",
    r"function renderOpsAgents",
    r"function renderBAgents",
    r"function renderDAgents",
    r"function renderWAgents"
]

missing_js = check_file("static/app.js", js_patterns)
print("Missing JS:", missing_js)

# -------------------------------
# 4. CSS CHECKS
# -------------------------------

print("\n=== CSS CHECKS ===")

css_patterns = [
    r"\.panel",
    r"\.dashboard-row",
    r"\.dashboard-column",
    r"\.ops-tab",
    r"\.b-tab",
    r"\.d-tab",
    r"\.w-tab",
    r"\.kpi-box",
    r"\.alert-box",
    r"\.briefing-box"
]

missing_css = check_file("static/styles.css", css_patterns)
print("Missing CSS:", missing_css)

# -------------------------------
# 5. AGENT ENGINE CHECKS
# -------------------------------

print("\n=== AGENT ENGINE CHECKS ===")

agent_patterns = [
    r"AGENTS",
    r"run_sla_monitor",
    r"run_delay_detector",
    r"run_entry_checker",
    r"run_customs_alert",
    r"run_pickup_monitor",
    r"run_delivery_monitor",
    r"run_receiving_checker",
    r"run_damage_detector"
]

missing_agents = check_file("ops-service/app/core/agents/service.py", agent_patterns)
print("Missing Agent Logic:", missing_agents)

# -------------------------------
# 6. SLA ENGINE CHECKS
# -------------------------------

print("\n=== SLA ENGINE CHECKS ===")

sla_patterns = [
    r"compute_ops_sla",
    r"compute_brokerage_sla",
    r"compute_domestic_sla",
    r"compute_warehouse_sla",
    r"risk_score",
    r"overall_status",
    r"sla_explanation"
]

missing_sla = check_file("ops-service/app/core/sla/sla.py", sla_patterns)
print("Missing SLA Logic:", missing_sla)

print("\n=== VALIDATION COMPLETE ===")

