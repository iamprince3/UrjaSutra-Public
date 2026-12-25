from fastapi import APIRouter, Depends, HTTPException
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.domain import Property, Opportunity, ActionItem

router = APIRouter(prefix="/api/v1/savings", tags=["savings"])


@router.get("/{site_id}")
def get_savings_center(site_id: str, db: Session = Depends(get_db)):
    site = db.query(Property).filter(Property.id == site_id).first()
    if not site:
        site = db.query(Property).first()

    opps = db.query(Opportunity).filter(
        Opportunity.property_id == site.id if site else True
    ).order_by(Opportunity.priority.asc()).all()

    items = [
        {
            "id": o.id,
            "category": o.category,
            "title": o.title,
            "description": o.description,
            "estimated_monthly_saving": o.estimated_monthly_saving,
            "annual_saving": o.annual_saving,
            "current_situation": o.current_situation,
            "proposed_change": o.proposed_change,
            "expected_effect": o.expected_effect,
            "assumptions": o.assumptions,
            "confidence": o.confidence,
            "difficulty": o.difficulty,
            "priority": o.priority,
            "status": o.status
        }
        for o in opps
    ]

    total_monthly = sum(o.estimated_monthly_saving for o in opps[:3])
    total_annual = total_monthly * 12.0

    return {
        "site_id": site.id if site else None,
        "site_name": site.name if site else "Primary Site",
        "total_potential_monthly_saving": total_monthly,
        "total_potential_annual_saving": total_annual,
        "headline": f"Potential Savings: ₹{total_monthly:,.0f} / month",
        "subheading": "Ranked actionable opportunities based on your verified consumption patterns and Discom tariff schedules.",
        "opportunities": items
    }


@router.post("/{opp_id}/add-to-plan")
def add_to_plan(opp_id: str, db: Session = Depends(get_db)):
    opp = db.query(Opportunity).filter(Opportunity.id == opp_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found.")

    # Check if already added
    existing = db.query(ActionItem).filter(
        ActionItem.property_id == opp.property_id,
        ActionItem.opportunity_id == opp.id
    ).first()

    if not existing:
        act = ActionItem(
            property_id=opp.property_id,
            opportunity_id=opp.id,
            title=opp.title,
            description=opp.proposed_change,
            category=opp.category,
            priority="High" if opp.priority <= 2 else "Medium",
            status="in_progress",
            before_metric=opp.current_situation[:40],
            after_metric=opp.expected_effect[:40]
        )
        db.add(act)
        opp.status = "in_progress"
        db.commit()
        db.refresh(act)
        return {"success": True, "action_id": act.id, "message": f"Added '{opp.title}' to your Action Plan."}

    return {"success": True, "action_id": existing.id, "message": "Already present in your Action Plan."}
