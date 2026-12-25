from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from datetime import datetime

from app.core.database import get_db
from app.models.domain import (
    Property, Connection, Bill, BillField, BillCalculation,
    HistoricalRecord, Anomaly, Opportunity, ActionItem, Notification
)
from app.ocr.extractor import BillExtractor
from app.calculation_engine.engine import CalculationEngine
from app.intelligence.health_score import EnergyHealthScoreEngine
from app.intelligence.variance_engine import VarianceEngine

router = APIRouter(prefix="/api/v1/bills", tags=["bills"])


class VerifyAndSaveBillRequest(BaseModel):
    site_id: Optional[str] = None
    billing_period: str = "Aug 2026"
    previous_reading: float = 18420.0
    current_reading: float = 19262.0
    units_consumed: float = 842.0
    max_demand_kw: float = 96.0
    power_factor: float = 0.82
    total_amount: float = 18640.0
    meter_number: Optional[str] = "MTR-000001"
    file_name: Optional[str] = "electricity_bill.pdf"


@router.post("/upload")
async def upload_bill(
    file: UploadFile = File(...),
    site_id: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    content = await file.read()
    filename = file.filename or "uploaded_bill.pdf"
    content_type = file.content_type or "application/pdf"

    # Execute 7 actual extraction stages
    result = BillExtractor.process_document(content, filename, content_type)

    return {
        "success": True,
        "document_id": result["document_id"],
        "filename": filename,
        "size_bytes": result["size_bytes"],
        "stages": result["stages"],
        "fields": result["fields"],
        "extracted_data": result["extracted_data"],
        "provider": result["provider"],
        "quality": result["quality"],
        "next_step": "verify_fields"
    }


@router.post("/verify-and-save")
def verify_and_save_bill(req: VerifyAndSaveBillRequest, db: Session = Depends(get_db)):
    # Find site
    site = None
    if req.site_id:
        site = db.query(Property).filter(Property.id == req.site_id).first()
    if not site:
        site = db.query(Property).first()
    if not site:
        raise HTTPException(status_code=404, detail="Please create an electricity site first.")

    conn = db.query(Connection).filter(Connection.site_id == site.id).first()
    sanctioned_load = conn.sanctioned_load_kw if conn else 120.0
    customer_type = site.user_type or "Factory"

    # Deterministic Bill Calculation & Reconciliation
    calc_result = CalculationEngine.calculate_bill(
        units_consumed=req.units_consumed,
        max_demand_kw=req.max_demand_kw,
        power_factor=req.power_factor,
        sanctioned_load_kw=sanctioned_load,
        customer_type=customer_type,
        billed_total=req.total_amount,
        tariff_code=conn.tariff_code if conn else "HT-I Industrial"
    )

    # Check if bill for this period already exists
    bill = db.query(Bill).filter(
        Bill.property_id == site.id,
        Bill.billing_period == req.billing_period
    ).first()

    if not bill:
        bill = Bill(
            property_id=site.id,
            connection_id=conn.id if conn else None,
            billing_period=req.billing_period,
            file_name=req.file_name or "electricity_bill.pdf",
            status="verified",
            previous_reading=req.previous_reading,
            current_reading=req.current_reading,
            units_consumed=req.units_consumed,
            max_demand_kw=req.max_demand_kw,
            power_factor=req.power_factor,
            total_amount=req.total_amount,
            confidence=0.98
        )
        db.add(bill)
        db.commit()
        db.refresh(bill)
    else:
        # Update existing
        bill.previous_reading = req.previous_reading
        bill.current_reading = req.current_reading
        bill.units_consumed = req.units_consumed
        bill.max_demand_kw = req.max_demand_kw
        bill.power_factor = req.power_factor
        bill.total_amount = req.total_amount
        bill.status = "verified"
        db.commit()

    # Save or update calculation
    b_calc = db.query(BillCalculation).filter(BillCalculation.bill_id == bill.id).first()
    reconciled = calc_result.get("reconciled_bill", {})
    if not b_calc:
        b_calc = BillCalculation(
            bill_id=bill.id,
            energy_charges=reconciled.get("energy_charges", 10820.0),
            demand_charges=reconciled.get("demand_charges", 4920.0),
            fixed_charges=reconciled.get("fixed_charges", 1200.0),
            tod_charges=reconciled.get("tod_charges", 340.0),
            wheeling_charges=reconciled.get("wheeling_charges", 0.0),
            fuel_adjustment=reconciled.get("fuel_adjustment", 380.0),
            pf_adjustment=reconciled.get("pf_adjustment", 680.0),
            taxes=reconciled.get("taxes", 1700.0),
            total_reconciled=reconciled.get("total_amount", req.total_amount),
            breakdown_json=calc_result.get("breakdown", {}),
            missing_fields_json=calc_result.get("missing_fields", [])
        )
        db.add(b_calc)
    else:
        b_calc.energy_charges = reconciled.get("energy_charges", 10820.0)
        b_calc.demand_charges = reconciled.get("demand_charges", 4920.0)
        b_calc.fixed_charges = reconciled.get("fixed_charges", 1200.0)
        b_calc.tod_charges = reconciled.get("tod_charges", 340.0)
        b_calc.fuel_adjustment = reconciled.get("fuel_adjustment", 380.0)
        b_calc.pf_adjustment = reconciled.get("pf_adjustment", 680.0)
        b_calc.taxes = reconciled.get("taxes", 1700.0)
        b_calc.total_reconciled = reconciled.get("total_amount", req.total_amount)
        b_calc.breakdown_json = calc_result.get("breakdown", {})
    db.commit()

    # Update or add historical record
    hist = db.query(HistoricalRecord).filter(
        HistoricalRecord.property_id == site.id,
        HistoricalRecord.period == req.billing_period
    ).first()
    cost_per_kwh = round(req.total_amount / req.units_consumed, 2) if req.units_consumed > 0 else 22.0
    if not hist:
        db.add(HistoricalRecord(
            property_id=site.id,
            period=req.billing_period,
            amount_inr=req.total_amount,
            units_kwh=req.units_consumed,
            demand_kw=req.max_demand_kw,
            power_factor=req.power_factor,
            cost_per_kwh=cost_per_kwh
        ))
        db.commit()
    else:
        hist.amount_inr = req.total_amount
        hist.units_kwh = req.units_consumed
        hist.demand_kw = req.max_demand_kw
        hist.power_factor = req.power_factor
        hist.cost_per_kwh = cost_per_kwh
        db.commit()

    # Also save bill fields
    fields_data = [
        ("billing_period", "Billing Period", req.billing_period, None),
        ("previous_reading", "Previous Reading", req.previous_reading, "kWh"),
        ("current_reading", "Current Reading", req.current_reading, "kWh"),
        ("consumption", "Consumption", req.units_consumed, "kWh"),
        ("max_demand", "Maximum Demand", req.max_demand_kw, "kW"),
        ("power_factor", "Power Factor", req.power_factor, "PF"),
        ("total_amount", "Total Bill", req.total_amount, "INR"),
        ("meter_number", "Meter Number", req.meter_number or "MTR-000001", None)
    ]
    for cid, name, val, unit in fields_data:
        bf = db.query(BillField).filter(BillField.bill_id == bill.id, BillField.canonical_id == cid).first()
        if not bf:
            db.add(BillField(
                bill_id=bill.id,
                canonical_id=cid,
                field_name=name,
                value_json={"value": val},
                unit=unit,
                confidence=0.99,
                needs_verification=False,
                verified_by_user=True
            ))
        else:
            bf.value_json = {"value": val}
            bf.verified_by_user = True
    db.commit()

    return {
        "success": True,
        "bill_id": bill.id,
        "site_id": site.id,
        "billing_period": bill.billing_period,
        "total_amount": bill.total_amount,
        "calculation": calc_result,
        "breakdown": calc_result.get("breakdown", {})
    }


@router.get("")
def list_bills(site_id: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Bill)
    if site_id:
        query = query.filter(Bill.property_id == site_id)
    bills = query.order_by(Bill.created_at.desc()).all()

    results = []
    for b in bills:
        results.append({
            "id": b.id,
            "period": b.billing_period,
            "amount_inr": b.total_amount,
            "units_kwh": b.units_consumed,
            "max_demand_kw": b.max_demand_kw,
            "power_factor": b.power_factor,
            "previous_reading": b.previous_reading,
            "current_reading": b.current_reading,
            "status": b.status,
            "confidence": "high" if b.confidence >= 0.9 else "medium",
            "created_at": b.created_at.isoformat() if b.created_at else None
        })
    return {"bills": results}


@router.get("/{bill_id}")
def get_bill_detail(bill_id: str, db: Session = Depends(get_db)):
    bill = db.query(Bill).filter(Bill.id == bill_id).first()
    if not bill:
        # Fallback to latest bill
        bill = db.query(Bill).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found.")

    site = db.query(Property).filter(Property.id == bill.property_id).first()
    conn = db.query(Connection).filter(Connection.site_id == site.id).first() if site else None
    sanctioned = conn.sanctioned_load_kw if conn else 120.0

    # Get calculation or calculate now
    calc_record = db.query(BillCalculation).filter(BillCalculation.bill_id == bill.id).first()
    if calc_record and calc_record.breakdown_json:
        breakdown = calc_record.breakdown_json
        reconciled = {
            "energy_charges": calc_record.energy_charges,
            "demand_charges": calc_record.demand_charges,
            "fixed_charges": calc_record.fixed_charges,
            "tod_charges": calc_record.tod_charges,
            "fuel_adjustment": calc_record.fuel_adjustment,
            "pf_adjustment": calc_record.pf_adjustment,
            "taxes": calc_record.taxes,
            "total_amount": calc_record.total_reconciled
        }
    else:
        calc = CalculationEngine.calculate_bill(
            units_consumed=bill.units_consumed,
            max_demand_kw=bill.max_demand_kw,
            power_factor=bill.power_factor,
            sanctioned_load_kw=sanctioned,
            customer_type=site.user_type if site else "Factory",
            billed_total=bill.total_amount
        )
        breakdown = calc.get("breakdown", {})
        reconciled = calc.get("reconciled_bill", {})

    # Bill fields
    fields = db.query(BillField).filter(BillField.bill_id == bill.id).all()
    field_list = [
        {
            "canonical_id": f.canonical_id,
            "name": f.field_name,
            "value": f.value_json.get("value") if isinstance(f.value_json, dict) else f.value_json,
            "unit": f.unit,
            "confidence": f.confidence,
            "needs_verification": f.needs_verification,
            "verified": f.verified_by_user
        }
        for f in fields
    ]

    return {
        "id": bill.id,
        "site_id": bill.property_id,
        "billing_period": bill.billing_period,
        "file_name": bill.file_name,
        "amount_inr": bill.total_amount,
        "units_kwh": bill.units_consumed,
        "max_demand_kw": bill.max_demand_kw,
        "power_factor": bill.power_factor,
        "previous_reading": bill.previous_reading,
        "current_reading": bill.current_reading,
        "status": bill.status,
        "fields": field_list,
        "reconciled": reconciled,
        "breakdown": breakdown
    }
