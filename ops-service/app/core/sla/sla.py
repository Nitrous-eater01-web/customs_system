# Simple overall_status and sla_explanation functions for router compatibility
def overall_status():
    return "met"


def sla_explanation():
    return "SLA met."


# SLA Engine 2.0
# Implements SLA calculations for Ops, Brokerage, Domestic, Warehouse


def compute_ops_sla(shipment):
    # Example logic: breach if delay_risk is high or sla_status is breach
    risk_score = 0
    if getattr(shipment, "delay_risk", None) == "high":
        risk_score += 2
    if getattr(shipment, "sla_status", None) == "breach":
        risk_score += 3
    overall_status = "breach" if risk_score >= 3 else "met"
    explanation = (
        "High delay risk and SLA breach."
        if overall_status == "breach"
        else "Ops SLA met."
    )
    return {
        "risk_score": risk_score,
        "overall_status": overall_status,
        "sla_explanation": explanation,
    }


def compute_brokerage_sla(shipment):
    risk_score = 0
    if getattr(shipment, "customs_status", None) == "hold":
        risk_score += 2
    if getattr(shipment, "missing_docs", 0):
        risk_score += 1
    overall_status = "breach" if risk_score >= 2 else "met"
    explanation = (
        "Customs hold or missing docs."
        if overall_status == "breach"
        else "Brokerage SLA met."
    )
    return {
        "risk_score": risk_score,
        "overall_status": overall_status,
        "sla_explanation": explanation,
    }


def compute_domestic_sla(shipment):
    risk_score = 0
    if getattr(shipment, "delivery_status", None) == "late":
        risk_score += 2
    if getattr(shipment, "pickup_status", None) == "pending":
        risk_score += 1
    overall_status = "breach" if risk_score >= 2 else "met"
    explanation = (
        "Late delivery or pickup pending."
        if overall_status == "breach"
        else "Domestic SLA met."
    )
    return {
        "risk_score": risk_score,
        "overall_status": overall_status,
        "sla_explanation": explanation,
    }


def compute_warehouse_sla(shipment):
    risk_score = 0
    if getattr(shipment, "receiving_status", None) == "pending":
        risk_score += 1
    if getattr(shipment, "damage_report", None):
        risk_score += 2
    overall_status = "breach" if risk_score >= 2 else "met"
    explanation = (
        "Pending receiving or damage reported."
        if overall_status == "breach"
        else "Warehouse SLA met."
    )
    return {
        "risk_score": risk_score,
        "overall_status": overall_status,
        "sla_explanation": explanation,
    }


def sla_module_breakdown():
    return {
        "ops": compute_ops_sla(None),
        "brokerage": compute_brokerage_sla(None),
        "domestic": compute_domestic_sla(None),
        "warehouse": compute_warehouse_sla(None),
    }
