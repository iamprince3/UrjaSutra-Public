from fastapi import APIRouter, Depends, HTTPException
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from datetime import datetime

from app.core.database import get_db
from app.models.domain import (
    Property, Connection, Bill, BillCalculation,
    HistoricalRecord, Anomaly, Opportunity, ActionItem
)
from app.intelligence.health_score import EnergyHealthScoreEngine
from app.intelligence.variance_engine import VarianceEngine

router = APIRouter(prefix="/api/v1/reports", tags=["reports"])


@router.get("/{site_id}")
def get_electricity_report(site_id: str, db: Session = Depends(get_db)):
    site = db.query(Property).filter(Property.id == site_id).first()
    if not site:
        site = db.query(Property).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found.")

    conn = db.query(Connection).filter(Connection.site_id == site.id).first()
    sanctioned_load = conn.sanctioned_load_kw if conn else 120.0

    # Bills & calculations
    bills = db.query(Bill).filter(Bill.property_id == site.id).order_by(Bill.created_at.desc()).all()
    latest = bills[0] if bills else None
    prev = bills[1] if len(bills) > 1 else None

    curr_cost = latest.total_amount if latest else 18640.0
    prev_cost = prev.total_amount if prev else 17180.0
    units = latest.units_consumed if latest else 842.0
    prev_units = prev.units_consumed if prev else 809.0
    demand = latest.max_demand_kw if latest else 96.0
    prev_demand = prev.max_demand_kw if prev else 81.0
    pf = latest.power_factor if latest else 0.82
    prev_pf = prev.power_factor if prev else 0.87
    period = latest.billing_period if latest else "Aug 2026"

    # Health score
    health_score = EnergyHealthScoreEngine.calculate(
        units_kwh=units,
        max_demand_kw=demand,
        sanctioned_load_kw=sanctioned_load,
        power_factor=pf,
        cost_per_kwh=round(curr_cost / units, 2) if units > 0 else 22.14,
        prev_units_kwh=prev_units
    )

    # Variance
    variance = VarianceEngine.analyze(
        curr_amount=curr_cost,
        prev_amount=prev_cost,
        curr_units=units,
        prev_units=prev_units,
        curr_demand=demand,
        prev_demand=prev_demand,
        curr_pf=pf,
        prev_pf=prev_pf
    )

    # Calculation details
    b_calc = db.query(BillCalculation).filter(BillCalculation.bill_id == latest.id).first() if latest else None
    breakdown = b_calc.breakdown_json if b_calc and b_calc.breakdown_json else {
        "energy": {"amount": 10820.0, "percentage": 58, "label": "Energy Charges"},
        "demand": {"amount": 4920.0, "percentage": 26, "label": "Demand Charges"},
        "fixed": {"amount": 1200.0, "percentage": 6, "label": "Fixed Charges"},
        "taxes_other": {"amount": 1700.0, "percentage": 10, "label": "Taxes & Other Charges"}
    }

    # Historical series
    history = db.query(HistoricalRecord).filter(HistoricalRecord.property_id == site.id).order_by(HistoricalRecord.created_at.asc()).all()
    history_list = [
        {
            "period": h.period,
            "cost_inr": h.amount_inr,
            "units_kwh": h.units_kwh,
            "demand_kw": h.demand_kw,
            "power_factor": h.power_factor,
            "cost_per_kwh": h.cost_per_kwh
        }
        for h in history[-12:]
    ]

    # Anomalies
    anomalies = db.query(Anomaly).filter(Anomaly.property_id == site.id).all()
    anomalies_list = [
        {
            "title": a.title,
            "severity": a.severity,
            "description": a.description,
            "potential_cause": a.potential_cause,
            "investigation_steps": a.investigation_steps
        }
        for a in anomalies
    ]

    # Opportunities
    opps = db.query(Opportunity).filter(Opportunity.property_id == site.id).order_by(Opportunity.priority.asc()).all()
    opps_list = [
        {
            "title": o.title,
            "category": o.category,
            "monthly_saving": o.estimated_monthly_saving,
            "annual_saving": o.annual_saving,
            "confidence": o.confidence,
            "difficulty": o.difficulty
        }
        for o in opps
    ]

    # Action plan from ActionItems
    actions = db.query(ActionItem).filter(ActionItem.property_id == site.id).order_by(ActionItem.priority.asc()).all()
    action_plan = [
        {
            "title": a.title,
            "description": a.description,
            "priority": a.priority,
            "status": a.status
        }
        for a in actions
    ] or [
        {
            "title": "Reduce Peak Demand",
            "description": "Stagger chiller and motor start-up to cap demand at 88 kW.",
            "priority": "High",
            "status": "pending"
        },
        {
            "title": "Fix Power Factor",
            "description": "Service APFC capacitor banks to eliminate PF penalty.",
            "priority": "High",
            "status": "pending"
        },
        {
            "title": "Shift Off-Peak Loads",
            "description": "Move water pumping and battery charging to 10 PM – 6 AM.",
            "priority": "Medium",
            "status": "pending"
        }
    ]

    # Variance shape aligned to frontend interface
    var_data = variance.get("what_changed", {})
    cost_change = var_data.get("cost", {})
    why_data = variance.get("why", {})
    # why_data is a dict with keys: headline, contributors, largest_contributor, narrative
    primary_driver = why_data.get("largest_contributor", "Demand increase") if isinstance(why_data, dict) else "Demand increase"
    summary_sentence = why_data.get("headline", "") if isinstance(why_data, dict) else ""

    cost_per_kwh = round(curr_cost / units, 2) if units > 0 else 22.14
    total_monthly_saving = sum(o["monthly_saving"] for o in opps_list)
    total_annual_saving = sum(o["annual_saving"] for o in opps_list)

    # Breakdown normalised to flat keys the frontend expects
    bd = breakdown
    flat_breakdown = {
        "energy_charges": bd.get("energy", {}).get("amount", 10820.0) if isinstance(bd.get("energy"), dict) else bd.get("energy_charges", 10820.0),
        "demand_charges": bd.get("demand", {}).get("amount", 4920.0) if isinstance(bd.get("demand"), dict) else bd.get("demand_charges", 4920.0),
        "fixed_charges": bd.get("fixed", {}).get("amount", 1200.0) if isinstance(bd.get("fixed"), dict) else bd.get("fixed_charges", 1200.0),
        "tod_charges": bd.get("tod_charges", 0.0),
        "taxes": bd.get("taxes_other", {}).get("amount", 1700.0) if isinstance(bd.get("taxes_other"), dict) else bd.get("taxes", 1700.0),
        "fuel_adjustment": bd.get("fuel_adjustment", 0.0),
        "pf_adjustment": bd.get("pf_adjustment", 0.0)
    }

    return {
        "report_id": f"URJA-REP-{period.replace(' ', '-')}-01",
        "generated_at": datetime.utcnow().strftime("%d %B %Y, %H:%M UTC"),
        # site block matches ReportData.site TypeScript interface exactly
        "site": {
            "name": site.name,
            "customer_type": site.user_type,
            "city": site.city or "",
            "state": site.state or "",
            "consumer_number": conn.consumer_number if conn else "000000000001",
            "meter_number": conn.meter_number if conn else "MTR-000001",
            "sanctioned_load_kw": sanctioned_load,
            "tariff_code": (conn.tariff_code if conn else None) or (conn.consumer_category if conn else None) or "HT-I Industrial"
        },
        # flat metric fields
        "billing_period": period,
        "current_bill_amount": curr_cost,
        "previous_bill_amount": prev_cost,
        "bill_change_pct": cost_change.get("percentage", round((curr_cost - prev_cost) / prev_cost * 100, 1) if prev_cost else 0.0),
        "current_units_kwh": units,
        "previous_units_kwh": prev_units,
        "units_change_pct": var_data.get("units", {}).get("percentage", round((units - prev_units) / prev_units * 100, 1) if prev_units else 0.0),
        "current_demand_kw": demand,
        "previous_demand_kw": prev_demand,
        "demand_change_pct": var_data.get("demand", {}).get("percentage", round((demand - prev_demand) / prev_demand * 100, 1) if prev_demand else 0.0),
        "current_power_factor": pf,
        "previous_power_factor": prev_pf,
        "cost_per_kwh": cost_per_kwh,
        "health_score": {
            "overall_score": health_score["total_score"],
            "rating": health_score["rating"],
            "summary": health_score["summary"]
        },
        "variance": {
            "net_change_amount": cost_change.get("difference", round(curr_cost - prev_cost, 2)),
            "primary_driver": primary_driver,
            "summary_sentence": summary_sentence or health_score.get("summary", "Bill analysis complete.")
        },
        "breakdown": flat_breakdown,
        "savings_opportunities": opps_list,
        "total_monthly_saving_potential": total_monthly_saving,
        "total_annual_saving_potential": total_annual_saving,
        "action_plan": action_plan
    }


@router.get("/default")
def get_default_report(db: Session = Depends(get_db)):
    """Convenience endpoint: return report for the first registered site."""
    site = db.query(Property).first()
    if not site:
        raise HTTPException(status_code=404, detail="No sites registered yet. Complete onboarding first.")
    return get_electricity_report(str(site.id), db)
