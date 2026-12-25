from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.domain import Property, Connection, Bill, AIConversation
from app.intelligence.advisor_engine import AIEnergyAdvisor

router = APIRouter(prefix="/api/v1/advisor", tags=["advisor"])


class AdvisorChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    site_id: Optional[str] = None
    locale: str = "en"


@router.post("/chat")
def chat_with_advisor(req: AdvisorChatRequest, db: Session = Depends(get_db)):
    site = None
    if req.site_id:
        site = db.query(Property).filter(Property.id == req.site_id).first()
    if not site:
        site = db.query(Property).first()

    conn = db.query(Connection).filter(Connection.site_id == site.id).first() if site else None

    # Get latest two bills
    bills = db.query(Bill).filter(Bill.property_id == site.id).order_by(Bill.created_at.desc()).all() if site else []
    latest = bills[0] if bills else None
    prev = bills[1] if len(bills) > 1 else None

    curr_cost = latest.total_amount if latest else 18640.0
    prev_cost = prev.total_amount if prev else 17180.0
    units_kwh = latest.units_consumed if latest else 842.0
    demand_kw = latest.max_demand_kw if latest else 96.0
    prev_demand_kw = prev.max_demand_kw if prev else 81.0
    pf = latest.power_factor if latest else 0.82
    sanctioned = conn.sanctioned_load_kw if conn else 120.0

    response_data = AIEnergyAdvisor.answer(
        question=req.message,
        locale=req.locale,
        site_name=site.name if site else "My Site",
        current_bill=curr_cost,
        prev_bill=prev_cost,
        units_kwh=units_kwh,
        demand_kw=demand_kw,
        prev_demand_kw=prev_demand_kw,
        power_factor=pf,
        sanctioned_load=sanctioned
    )

    # Persist conversation
    if site:
        conv = db.query(AIConversation).filter(AIConversation.property_id == site.id).first()
        msg_payload = {
            "user": req.message,
            "advisor": response_data,
            "timestamp": "now"
        }
        if not conv:
            conv = AIConversation(
                property_id=site.id,
                locale=req.locale,
                messages=[msg_payload]
            )
            db.add(conv)
        else:
            current_msgs = list(conv.messages) if isinstance(conv.messages, list) else []
            current_msgs.append(msg_payload)
            conv.messages = current_msgs[-20:] # Keep last 20
        db.commit()

    return {
        "success": True,
        "query": req.message,
        "site_id": site.id if site else None,
        "response": response_data
    }
