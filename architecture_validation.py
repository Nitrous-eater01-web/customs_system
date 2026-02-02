import os
import re

# ============================================================
# CONFIGURATION
# ============================================================

ARCH = {
    "backend_endpoints": [
        "/api/dashboard",
        "/api/shipments/{id}/ai-summary",
        "/api/shipments/{id}/timeline",
        "/api/search",
    ],
    "sla_functions": [
        "compute_ops_sla",
        "compute_brokerage_sla",
        "compute_domestic_sla",
        "compute_warehouse_sla",
        "risk_score",
        "overall_status",
        "sla_explanation",
        "sla_module_breakdown",
    ],
    "agent_functions": [
        "run_sla_monitor",
        "run_delay_detector",
        "run_entry_checker",
        "run_customs_alert",
        "run_pickup_monitor",
        "run_delivery_monitor",
        "run_receiving_checker",
        "run_damage_detector",
    ],
    "html_ids": [
        "dashboard-panel",
        "shipment-master-summary-panel",
        "shipment-timeline-panel",
        "kpi-ops",
        "kpi-brokerage",
        "kpi-domestic",
        "kpi-warehouse",
        "dashboard-alerts",
        "dashboard-ai-briefing",
        "dashboard-agents",
        "ops-agents",
        "b-agents",
        "d-agents",
        "w-agents",
    ],
    "js_functions": [
        "openDashboard",
        "openMasterSummary",
        "openUnifiedTimeline",
        "renderDashboardKPIs",
        "renderDashboardAlerts",
        "renderDashboardAIBriefing",
        "renderDashboardAgents",
        "renderUnifiedTimeline",
        "renderMasterSummary",
        "renderOpsAgents",
        "renderBAgents",
        "renderDAgents",
        "renderWAgents",
    ],
    "css_classes": [
        ".panel",
        ".dashboard-row",
        ".dashboard-column",
        ".kpi-box",
        ".alert-box",
        ".briefing-box",
        ".ops-tab",
        ".b-tab",
        ".d-tab",
        ".w-tab",
    ],
}

# ============================================================
# UTILITIES
# ============================================================


def read(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()
    except:
        return ""


def exists_in(content, pattern):
    return re.search(pattern, content) is not None


# ============================================================
# CHECKERS
# ============================================================


def check_backend_endpoints():
    print("\n=== BACKEND ENDPOINT CHECK ===")

    api_files = [
        "ops-service/app/routers/shipments.py",
        "ops-service/app/routers/timeline.py",
    ]

    combined = ""
    for f in api_files:
        try:
            with open(f, "r", encoding="utf-8") as file:
                content = file.read()
                print(f"\n--- DEBUG: Scanning {f} ---")
                print(content)
                combined += content.replace(" ", "").replace("\t", "")
        except FileNotFoundError:
            print(f"ERROR: File not found: {f}")

    expected = [
        "/api/shipments/{id}/ai-summary",
        "/api/shipments/{id}/timeline",
    ]

    for ep in expected:
        ep_clean = ep.replace(" ", "").replace("\t", "")
        if ep_clean in combined:
            print(f"PASS: {ep}")
        else:
            print(f"FAIL: {ep}")


def check_sla_functions():
    print("\n=== SLA FUNCTION CHECK ===")
    content = read("ops-service/app/core/sla/sla.py")

    for fn in ARCH["sla_functions"]:
        if fn in content:
            print(f"PASS: {fn}")
        else:
            print(f"FAIL: {fn}")


def check_agent_functions():
    print("\n=== AGENT FUNCTION CHECK ===")
    content = read("ops-service/app/core/agents/service.py")

    for fn in ARCH["agent_functions"]:
        if fn in content:
            print(f"PASS: {fn}")
        else:
            print(f"FAIL: {fn}")


def check_html_ids():
    print("\n=== HTML PANEL CHECK ===")
    content = read("templates/index.html")

    for idv in ARCH["html_ids"]:
        if idv in content:
            print(f"PASS: {idv}")
        else:
            print(f"FAIL: {idv}")


def check_js_functions():
    print("\n=== JS FUNCTION CHECK ===")
    content = read("static/app.js")

    for fn in ARCH["js_functions"]:
        if fn in content:
            print(f"PASS: {fn}")
        else:
            print(f"FAIL: {fn}")


def check_css_classes():
    print("\n=== CSS CLASS CHECK ===")
    content = read("static/styles.css")

    for cls in ARCH["css_classes"]:
        if cls in content:
            print(f"PASS: {cls}")
        else:
            print(f"FAIL: {cls}")


# ============================================================
# RUN ALL CHECKS
# ============================================================

if __name__ == "__main__":
    check_backend_endpoints()
    check_sla_functions()
    check_agent_functions()
    check_html_ids()
    check_js_functions()
    check_css_classes()

    print("\n=== ARCHITECTURE VALIDATION COMPLETE ===")
