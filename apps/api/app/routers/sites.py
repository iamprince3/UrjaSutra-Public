from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.domain import User, Property, Connection, Bill

router = APIRouter(prefix="/api/v1/sites", tags=["sites"])


class SiteCreateRequest(BaseModel):
    name: str
    customer_type: str = "Commercial" # Home, Shop / Small Business, Office, Factory, Hostel, Hospital, Other
    state: str = "Maharashtra"
    city: str = "Pune"
    address: Optional[str] = None
    
    # Connection fields (optional - "I'll add this later")
    consumer_number: Optional[str] = None
    utility: Optional[str] = "MSEDCL"
    consumer_category: Optional[str] = None
    meter_number: Optional[str] = None
    sanctioned_load_kw: Optional[float] = 50.0
    connected_load_kw: Optional[float] = 60.0
    voltage_category: Optional[str] = "LT"


@router.get("")
def list_sites(db: Session = Depends(get_db)):
    sites = db.query(Property).all()
    results = []
    for s in sites:
        conn = db.query(Connection).filter(Connection.site_id == s.id).first()
        bill_count = db.query(Bill).filter(Bill.property_id == s.id).count()
        results.append({
            "id": s.id,
            "name": s.name,
            "customer_type": s.user_type,
            "state": s.state,
            "city": s.city,
            "address": s.address,
            "bill_count": bill_count,
            "connection": {
                "id": conn.id,
                "consumer_number": conn.consumer_number,
                "utility": conn.utility,
                "consumer_category": conn.consumer_category,
                "meter_number": conn.meter_number,
                "sanctioned_load_kw": conn.sanctioned_load_kw,
                "connected_load_kw": conn.connected_load_kw,
                "voltage_category": conn.voltage_category
            } if conn else None
        })
    return {"sites": results}


@router.post("")
def create_site(req: SiteCreateRequest, db: Session = Depends(get_db)):
    user = db.query(User).first()
    user_id = user.id if user else None

    site = Property(
        user_id=user_id,
        name=req.name,
        user_type=req.customer_type,
        region=req.state,
        state=req.state,
        city=req.city,
        address=req.address
    )
    db.add(site)
    db.commit()
    db.refresh(site)

    # Add connection if provided
    conn = None
    if req.consumer_number or req.utility:
        conn = Connection(
            site_id=site.id,
            consumer_number=req.consumer_number or "UNASSIGNED",
            utility=req.utility or "State Discom",
            state=req.state,
            city=req.city,
            consumer_category=req.consumer_category or ("Residential" if req.customer_type == "Home" else "Commercial (LT)"),
            meter_number=req.meter_number or "",
            sanctioned_load_kw=req.sanctioned_load_kw or 25.0,
            connected_load_kw=req.connected_load_kw or 30.0,
            voltage_category=req.voltage_category or "LT"
        )
        db.add(conn)
        db.commit()
        db.refresh(conn)

    return {
        "success": True,
        "site": {
            "id": site.id,
            "name": site.name,
            "customer_type": site.user_type,
            "state": site.state,
            "city": site.city
        },
        "connection": {
            "id": conn.id if conn else None,
            "consumer_number": conn.consumer_number if conn else None,
            "utility": conn.utility if conn else None
        } if conn else None
    }


@router.get("/{site_id}")
def get_site(site_id: str, db: Session = Depends(get_db)):
    site = db.query(Property).filter(Property.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found.")

    conn = db.query(Connection).filter(Connection.site_id == site.id).first()
    bill_count = db.query(Bill).filter(Bill.property_id == site.id).count()

    return {
        "id": site.id,
        "name": site.name,
        "customer_type": site.user_type,
        "state": site.state,
        "city": site.city,
        "address": site.address,
        "bill_count": bill_count,
        "connection": {
            "id": conn.id if conn else None,
            "consumer_number": conn.consumer_number if conn else None,
            "utility": conn.utility if conn else None,
            "consumer_category": conn.consumer_category if conn else None,
            "meter_number": conn.meter_number if conn else None,
            "sanctioned_load_kw": conn.sanctioned_load_kw if conn else None,
            "connected_load_kw": conn.connected_load_kw if conn else None,
            "voltage_category": conn.voltage_category if conn else None
        } if conn else None
    }
