from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.domain import Property, Bill, WhatIfScenario
from app.intelligence.simulator_engine import SimulatorEngine

router = APIRouter(prefix="/api/v1/simulate", tags=["simulator"])


class SimulationRequest(BaseModel):
    site_id: Optional[str] = None
    consumption_reduction_pct: float = Field(0.0, ge=0.0, le=100.0)
    demand_reduction_kw: float = Field(0.0, ge=0.0, le=500.0)
    target_power_factor: float = Field(0.82, ge=0.80, le=1.00)
    solar_capacity_kw: float = Field(0.0, ge=0.0, le=500.0)
    battery_capacity_kwh: float = Field(0.0, ge=0.0, le=2000.0)
    load_shift_pct: float = Field(0.0, ge=0.0, le=100.0)
    save_scenario: bool = False
    scenario_name: Optional[str] = "What-If Scenario"


@router.post("")
def run_simulation(req: SimulationRequest, db: Session = Depends(get_db)):
    site = None
    if req.site_id:
        site = db.query(Property).filter(Property.id == req.site_id).first()
    if not site:
        site = db.query(Property).first()

    # Get latest bill parameters
    bill = db.query(Bill).filter(Bill.property_id == site.id).order_by(Bill.created_at.desc()).first() if site else None

    base_bill = bill.total_amount if bill else 18640.0
    base_units = bill.units_consumed if bill else 842.0
    base_demand = bill.max_demand_kw if bill else 96.0
    base_pf = bill.power_factor if bill else 0.82

    result = SimulatorEngine.simulate(
        base_bill_amount=base_bill,
        base_units_kwh=base_units,
        base_demand_kw=base_demand,
        base_pf=base_pf,
        consumption_reduction_pct=req.consumption_reduction_pct,
        demand_reduction_kw=req.demand_reduction_kw,
        target_power_factor=req.target_power_factor,
        solar_capacity_kw=req.solar_capacity_kw,
        battery_capacity_kwh=req.battery_capacity_kwh,
        load_shift_pct=req.load_shift_pct
    )

    if req.save_scenario and site:
        scen = WhatIfScenario(
            property_id=site.id,
            name=req.scenario_name or "Custom Scenario",
            inputs_json=req.model_dump(),
            outputs_json=result,
            difference_json={"monthly_savings": result["monthly_savings"]},
            annual_impact_inr=result["annual_impact"]
        )
        db.add(scen)
        db.commit()

    return result
