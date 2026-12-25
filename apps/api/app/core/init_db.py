from datetime import datetime
from sqlalchemy.orm import Session
from app.models.base import Base
from app.models.domain import (
    User, Property, Connection, Bill, BillField, BillCalculation,
    HistoricalRecord, Anomaly, Opportunity, ActionItem, Notification, TariffVersion
)
from app.core.database import engine, SessionLocal
import hashlib


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def seed_database(db: Session):
    # Check if a user already exists
    user = db.query(User).filter(User.email == "demo@example.com").first()
    if not user:
        user = User(
            email="demo@example.com",
            full_name="Demo Customer",
            password_hash=hash_password("demo-only-not-for-production"),
            role="consumer",
            locale="en",
            consent_status="consented"
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    # Check if a site exists
    site = db.query(Property).filter(Property.user_id == user.id).first()
    if not site:
        site = Property(
            user_id=user.id,
            name="Demo Industrial Site",
            user_type="Factory",
            region="Maharashtra",
            state="Maharashtra",
            city="Pune",
            address="Demo training site (no physical address)"
        )
        db.add(site)
        db.commit()
        db.refresh(site)

    # Check connection
    conn = db.query(Connection).filter(Connection.site_id == site.id).first()
    if not conn:
        conn = Connection(
            site_id=site.id,
            consumer_number="000000000001",
            utility="MSEDCL",
            state="Maharashtra",
            city="Pune",
            consumer_category="HT-I Industrial",
            meter_number="MTR-000001",
            sanctioned_load_kw=120.0,
            connected_load_kw=135.0,
            voltage_category="11 kV HT",
            tariff_code="HT-I(A)"
        )
        db.add(conn)
        db.commit()
        db.refresh(conn)

    # Historical 12 months records
    existing_history = db.query(HistoricalRecord).filter(HistoricalRecord.property_id == site.id).count()
    if existing_history == 0:
        historical_data = [
            ("Sep 2025", 15200, 740, 76, 0.92, 20.54),
            ("Oct 2025", 15800, 765, 78, 0.91, 20.65),
            ("Nov 2025", 16100, 780, 79, 0.90, 20.64),
            ("Dec 2025", 16400, 790, 80, 0.90, 20.76),
            ("Jan 2026", 16200, 785, 78, 0.91, 20.64),
            ("Feb 2026", 16500, 795, 80, 0.90, 20.75),
            ("Mar 2026", 17200, 825, 83, 0.89, 20.85),
            ("Apr 2026", 17800, 840, 84, 0.88, 21.19),
            ("May 2026", 17950, 845, 85, 0.88, 21.24),
            ("Jun 2026", 16920, 810, 80, 0.90, 20.89),
            ("Jul 2026", 17180, 809, 81, 0.87, 21.24),
            ("Aug 2026", 18640, 842, 96, 0.82, 22.14),
        ]
        for period, amt, units, dem, pf, cpk in historical_data:
            db.add(HistoricalRecord(
                property_id=site.id,
                period=period,
                amount_inr=amt,
                units_kwh=units,
                demand_kw=dem,
                power_factor=pf,
                cost_per_kwh=cpk
            ))
        db.commit()

    # Latest Bill
    latest_bill = db.query(Bill).filter(Bill.property_id == site.id, Bill.billing_period == "Aug 2026").first()
    if not latest_bill:
        latest_bill = Bill(
            property_id=site.id,
            connection_id=conn.id,
            billing_period="Aug 2026",
            period_start=datetime(2026, 8, 1),
            period_end=datetime(2026, 8, 31),
            file_name="Apex_Aug_2026_Bill.pdf",
            file_size_bytes=248900,
            status="verified",
            previous_reading=18420.0,
            current_reading=19262.0,
            units_consumed=842.0,
            max_demand_kw=96.0,
            power_factor=0.82,
            total_amount=18640.0,
            confidence=0.98
        )
        db.add(latest_bill)
        db.commit()
        db.refresh(latest_bill)

        # Bill fields
        fields = [
            ("billing_period", "Billing Period", "Aug 2026", None, 0.99, False),
            ("previous_reading", "Previous Reading", 18420, "kWh", 0.99, False),
            ("current_reading", "Current Reading", 19262, "kWh", 0.99, False),
            ("consumption", "Consumption", 842, "kWh", 0.99, False),
            ("max_demand", "Maximum Demand", 96, "kW", 0.96, False),
            ("power_factor", "Power Factor", 0.82, "PF", 0.88, False),
            ("total_amount", "Total Bill", 18640, "INR", 0.99, False),
            ("meter_number", "Meter Number", "MTR-000001", None, 0.98, False),
            ("sanctioned_load", "Sanctioned Load", 120, "kW", 0.98, False),
        ]
        for cid, name, val, unit, conf, need_v in fields:
            db.add(BillField(
                bill_id=latest_bill.id,
                canonical_id=cid,
                field_name=name,
                value_json={"value": val},
                unit=unit,
                confidence=conf,
                needs_verification=need_v,
                verified_by_user=True
            ))

        # Bill calculation
        calc = BillCalculation(
            bill_id=latest_bill.id,
            energy_charges=10820.0,
            demand_charges=4920.0,
            fixed_charges=1200.0,
            tod_charges=340.0,
            wheeling_charges=0.0,
            fuel_adjustment=380.0,
            pf_adjustment=680.0,  # penalty for PF 0.82 < 0.90
            taxes=1700.0,
            other_charges=0.0,
            credits=-1420.0,      # prompt adjustment
            total_reconciled=18640.0,
            breakdown_json={
                "energy": {"amount": 10820.0, "percentage": 58, "description": "Base active energy charges for 842 kWh at blended rate ₹12.85/kWh"},
                "demand": {"amount": 4920.0, "percentage": 26, "description": "Demand charges for 96 kW peak demand at ₹51.25/kW"},
                "fixed": {"amount": 1200.0, "percentage": 6, "description": "Standard connection capacity charge for 120 kW sanctioned load"},
                "taxes_other": {"amount": 1700.0, "percentage": 10, "description": "Electricity duty (9.3%) and municipal tax"}
            },
            missing_fields_json=[]
        )
        db.add(calc)
        db.commit()

    # Anomalies
    if db.query(Anomaly).filter(Anomaly.property_id == site.id).count() == 0:
        anomalies = [
            Anomaly(
                property_id=site.id,
                bill_id=latest_bill.id if latest_bill else None,
                anomaly_type="demand_spike",
                title="Unusual Demand Surge",
                severity="high",
                description="Your maximum demand reached 96 kW, which is 18.5% higher than your recent normal range (81 kW).",
                financial_impact_min=1120.0,
                financial_impact_max=1600.0,
                potential_cause="Simultaneous startup of heavy induction motors or HVAC chillers during afternoon production peak.",
                investigation_steps=[
                    "Check logger logs between 2:00 PM and 4:30 PM",
                    "Verify compressor cycling schedules",
                    "Stagger motor ignition sequence with soft starters"
                ],
                status="active"
            ),
            Anomaly(
                property_id=site.id,
                bill_id=latest_bill.id if latest_bill else None,
                anomaly_type="pf_deterioration",
                title="Power Factor Penalty Triggered",
                severity="medium",
                description="Power factor dropped from 0.87 to 0.82, triggering an ₹680 low PF penalty on this billing cycle.",
                financial_impact_min=680.0,
                financial_impact_max=860.0,
                potential_cause="Degraded capacitor banks in APFC panel or increased inductive reactive load.",
                investigation_steps=[
                    "Inspect APFC panel contactors and capacitors",
                    "Replace blown capacitor stages",
                    "Ensure controller target setpoint is >= 0.98"
                ],
                status="active"
            )
        ]
        for a in anomalies:
            db.add(a)
        db.commit()

    # Opportunities
    if db.query(Opportunity).filter(Opportunity.property_id == site.id).count() == 0:
        opps = [
            Opportunity(
                property_id=site.id,
                category="peak_demand",
                title="Reduce Peak Demand",
                description="Stagger equipment startup to limit maximum demand within 88 kW.",
                estimated_monthly_saving=1540.0,
                annual_saving=18480.0,
                current_situation="Current peak demand: 96 kW recorded in August.",
                proposed_change="Stagger heavy induction motor startups and shift non-critical cooling to maintain demand below 88 kW.",
                expected_effect="Lowers billing demand by 8 kW without affecting production output.",
                assumptions="Tariff and operating pattern remain unchanged; equipment sequencing implemented.",
                confidence="High",
                difficulty="Medium",
                priority=1,
                status="active"
            ),
            Opportunity(
                property_id=site.id,
                category="power_factor",
                title="Improve Power Factor to 0.98",
                description="Service capacitor banks to restore power factor from 0.82 to 0.98.",
                estimated_monthly_saving=860.0,
                annual_saving=10320.0,
                current_situation="Current average power factor is 0.82, causing penalty charges.",
                proposed_change="Replace weak capacitors in the APFC panel to maintain PF above 0.98 consistently.",
                expected_effect="Eliminates ₹680 penalty and unlocks a 1.5% utility power factor incentive rebate.",
                assumptions="APFC panel tuned and maintained; reactive kVAR demand properly compensated.",
                confidence="High",
                difficulty="Easy",
                priority=2,
                status="active"
            ),
            Opportunity(
                property_id=site.id,
                category="load_shifting",
                title="Shift Loads to Off-Peak Hours",
                description="Move flexible pump and charging cycles to off-peak night hours (10 PM – 6 AM).",
                estimated_monthly_saving=520.0,
                annual_saving=6240.0,
                current_situation="18% of total consumption currently runs during off-peak night window.",
                proposed_change="Automate water pumping and batch recharging to operate between 10:00 PM and 6:00 AM.",
                expected_effect="Takes advantage of the ₹1.50/kWh Time-of-Day (TOD) off-peak discount.",
                assumptions="Processes can run unattended during night shift.",
                confidence="Medium",
                difficulty="Medium",
                priority=3,
                status="active"
            ),
            Opportunity(
                property_id=site.id,
                category="solar_pv",
                title="Install 10 kWp Rooftop Solar PV",
                description="Generate ~1,200 kWh/month of self-generated clean solar energy with Net Metering.",
                estimated_monthly_saving=3900.0,
                annual_saving=46800.0,
                current_situation="Grid electricity import: 842+ kWh/month at commercial rates.",
                proposed_change="Install a 10 kWp grid-tied rooftop solar array on factory shed roof.",
                expected_effect="Reduces daytime grid draw and exports surplus energy on non-working days.",
                assumptions="Unshaded rooftop area >= 800 sq ft; Discom net-metering approval.",
                confidence="High",
                difficulty="Medium",
                priority=4,
                status="active"
            )
        ]
        for opp in opps:
            db.add(opp)
        db.commit()

    # Action Items
    if db.query(ActionItem).filter(ActionItem.property_id == site.id).count() == 0:
        actions = [
            ActionItem(
                property_id=site.id,
                title="Verify and control maximum demand during peak shift",
                description="Audit equipment operational logs between 2:00 PM and 5:00 PM to identify peak spikes.",
                category="demand",
                priority="High",
                status="in_progress",
                before_metric="96 kW",
                after_metric="88 kW target",
                observed_saving_inr=0.0
            ),
            ActionItem(
                property_id=site.id,
                title="Inspect APFC panel capacitor bank",
                description="Check capacitor steps and contactors to eliminate 0.82 PF penalty.",
                category="power_factor",
                priority="High",
                status="not_started",
                before_metric="0.82 PF",
                after_metric="0.98 PF target",
                observed_saving_inr=0.0
            ),
            ActionItem(
                property_id=site.id,
                title="Schedule water pumping and heating to off-peak night hours",
                description="Add digital timer relays to pump panels.",
                category="tod",
                priority="Medium",
                status="not_started",
                before_metric="18% off-peak",
                after_metric="30% off-peak target",
                observed_saving_inr=0.0
            ),
            ActionItem(
                property_id=site.id,
                title="Evaluate 10 kWp Rooftop Solar proposal",
                description="Review structural rooftop suitability and Discom net-metering application.",
                category="solar",
                priority="Low",
                status="not_started",
                before_metric="0 kW solar",
                after_metric="10 kWp solar target",
                observed_saving_inr=0.0
            )
        ]
        for act in actions:
            db.add(act)
        db.commit()

    # Notifications
    if db.query(Notification).filter(Notification.property_id == site.id).count() == 0:
        notes = [
            Notification(
                user_id=user.id,
                property_id=site.id,
                title="Bill Increase Notice",
                message="Your latest electricity bill is 8.4% higher than your previous bill (₹18,640 vs ₹17,180).",
                category="alert",
                severity="warning"
            ),
            Notification(
                user_id=user.id,
                property_id=site.id,
                title="Power Factor Penalty Warning",
                message="Your power factor has deteriorated to 0.82, triggering an ₹680 monthly surcharge.",
                category="alert",
                severity="warning"
            ),
            Notification(
                user_id=user.id,
                property_id=site.id,
                title="Savings Opportunities Detected",
                message="UrjaSutra detected potential savings of ₹2,920/month across peak demand and power factor.",
                category="saving",
                severity="info"
            )
        ]
        for note in notes:
            db.add(note)
        db.commit()


def init_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
