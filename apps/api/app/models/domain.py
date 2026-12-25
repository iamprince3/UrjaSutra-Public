from __future__ import annotations

from datetime import datetime
from uuid import uuid4
from typing import Optional, List, Dict, Any

from sqlalchemy import JSON, Boolean, DateTime, Float, ForeignKey, Integer, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class TimestampedModel(Base):
    __abstract__ = True
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=func.now(), onupdate=func.now()
    )


class Organization(TimestampedModel):
    __tablename__ = "organizations"
    name: Mapped[str] = mapped_column(String(200))
    status: Mapped[str] = mapped_column(String(40), default="active")


class User(TimestampedModel):
    __tablename__ = "users"
    organization_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("organizations.id"), nullable=True
    )
    email: Mapped[str] = mapped_column(String(320), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), default="")
    full_name: Mapped[str] = mapped_column(String(200), default="Customer")
    role: Mapped[str] = mapped_column(String(40), default="consumer")
    locale: Mapped[str] = mapped_column(String(12), default="en")
    consent_status: Mapped[str] = mapped_column(String(40), default="consented")


class Property(TimestampedModel):
    __tablename__ = "properties"
    organization_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("organizations.id"), nullable=True, index=True
    )
    user_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("users.id"), nullable=True, index=True)
    name: Mapped[str] = mapped_column(String(200))
    user_type: Mapped[str] = mapped_column(String(40), default="Commercial") # Home, Shop / Small Business, Office, Factory, Hostel, Hospital, Other
    region: Mapped[str] = mapped_column(String(120), default="Maharashtra")
    state: Mapped[str] = mapped_column(String(120), default="Maharashtra")
    city: Mapped[str] = mapped_column(String(120), default="Mumbai")
    address: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)


# Site alias for Property
Site = Property


class Meter(TimestampedModel):
    __tablename__ = "meters"
    property_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"), index=True)
    masked_identifier: Mapped[str] = mapped_column(String(80), default="")
    adapter_type: Mapped[str] = mapped_column(String(60), default="manual_upload")
    status: Mapped[str] = mapped_column(String(40), default="active")


class Connection(TimestampedModel):
    __tablename__ = "connections"
    site_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"), index=True)
    consumer_number: Mapped[str] = mapped_column(String(80), index=True)
    utility: Mapped[str] = mapped_column(String(160), default="MSEDCL")
    state: Mapped[str] = mapped_column(String(120), default="Maharashtra")
    city: Mapped[str] = mapped_column(String(120), default="Mumbai")
    consumer_category: Mapped[str] = mapped_column(String(80), default="Commercial (LT)")
    meter_number: Mapped[str] = mapped_column(String(80), default="")
    sanctioned_load_kw: Mapped[float] = mapped_column(Float, default=100.0)
    connected_load_kw: Mapped[float] = mapped_column(Float, default=110.0)
    voltage_category: Mapped[str] = mapped_column(String(40), default="LT")
    tariff_code: Mapped[str] = mapped_column(String(60), default="LT-II Commercial")


class Bill(TimestampedModel):
    __tablename__ = "bills"
    property_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"), index=True)
    meter_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    connection_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    billing_period: Mapped[str] = mapped_column(String(60), default="") # e.g. "Aug 2026"
    period_start: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    period_end: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    file_object_key: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    file_name: Mapped[str] = mapped_column(String(255), default="electricity_bill.pdf")
    file_size_bytes: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(40), default="verified") # uploaded, verified, calculated, analyzed
    source: Mapped[str] = mapped_column(String(80), default="user_upload")
    
    # Core Energy Data
    previous_reading: Mapped[float] = mapped_column(Float, default=0.0)
    current_reading: Mapped[float] = mapped_column(Float, default=0.0)
    units_consumed: Mapped[float] = mapped_column(Float, default=0.0) # kWh
    max_demand_kw: Mapped[float] = mapped_column(Float, default=0.0) # kW / kVA
    power_factor: Mapped[float] = mapped_column(Float, default=0.90)
    total_amount: Mapped[float] = mapped_column(Float, default=0.0) # INR
    confidence: Mapped[float] = mapped_column(Float, default=0.95)


class BillField(TimestampedModel):
    __tablename__ = "bill_fields"
    bill_id: Mapped[str] = mapped_column(String(36), ForeignKey("bills.id"), index=True)
    canonical_id: Mapped[str] = mapped_column(String(100), index=True)
    field_name: Mapped[str] = mapped_column(String(120), default="")
    value_json: Mapped[Any] = mapped_column(JSON, default=dict)
    unit: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    confidence: Mapped[float] = mapped_column(Float, default=0.9)
    needs_verification: Mapped[bool] = mapped_column(Boolean, default=False)
    source_bbox: Mapped[Optional[Any]] = mapped_column(JSON, nullable=True)
    verified_by_user: Mapped[bool] = mapped_column(Boolean, default=True)


class BillCalculation(TimestampedModel):
    __tablename__ = "bill_calculations"
    bill_id: Mapped[str] = mapped_column(String(36), ForeignKey("bills.id"), index=True)
    energy_charges: Mapped[float] = mapped_column(Float, default=0.0)
    demand_charges: Mapped[float] = mapped_column(Float, default=0.0)
    fixed_charges: Mapped[float] = mapped_column(Float, default=0.0)
    tod_charges: Mapped[float] = mapped_column(Float, default=0.0)
    wheeling_charges: Mapped[float] = mapped_column(Float, default=0.0)
    fuel_adjustment: Mapped[float] = mapped_column(Float, default=0.0)
    pf_adjustment: Mapped[float] = mapped_column(Float, default=0.0)
    taxes: Mapped[float] = mapped_column(Float, default=0.0)
    other_charges: Mapped[float] = mapped_column(Float, default=0.0)
    credits: Mapped[float] = mapped_column(Float, default=0.0)
    total_reconciled: Mapped[float] = mapped_column(Float, default=0.0)
    breakdown_json: Mapped[Any] = mapped_column(JSON, default=dict)
    missing_fields_json: Mapped[Any] = mapped_column(JSON, default=list)


class HistoricalRecord(TimestampedModel):
    __tablename__ = "historical_records"
    property_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"), index=True)
    period: Mapped[str] = mapped_column(String(40), index=True) # "2026-08" or "Aug 2026"
    amount_inr: Mapped[float] = mapped_column(Float)
    units_kwh: Mapped[float] = mapped_column(Float)
    demand_kw: Mapped[float] = mapped_column(Float)
    power_factor: Mapped[float] = mapped_column(Float)
    cost_per_kwh: Mapped[float] = mapped_column(Float)


class Anomaly(TimestampedModel):
    __tablename__ = "anomalies"
    property_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"), index=True)
    bill_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    anomaly_type: Mapped[str] = mapped_column(String(80)) # demand_spike, pf_deterioration, unusual_consumption, billing_inconsistency
    title: Mapped[str] = mapped_column(String(200))
    severity: Mapped[str] = mapped_column(String(40), default="medium") # high, medium, low
    description: Mapped[str] = mapped_column(Text)
    financial_impact_min: Mapped[float] = mapped_column(Float, default=0.0)
    financial_impact_max: Mapped[float] = mapped_column(Float, default=0.0)
    potential_cause: Mapped[str] = mapped_column(Text, default="")
    investigation_steps: Mapped[Any] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(40), default="active") # active, investigating, resolved


class Opportunity(TimestampedModel):
    __tablename__ = "opportunities"
    property_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"), index=True)
    category: Mapped[str] = mapped_column(String(80)) # peak_demand, power_factor, load_shifting, solar_pv, tariff_optimization
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    estimated_monthly_saving: Mapped[float] = mapped_column(Float)
    annual_saving: Mapped[float] = mapped_column(Float)
    current_situation: Mapped[str] = mapped_column(Text)
    proposed_change: Mapped[str] = mapped_column(Text)
    expected_effect: Mapped[str] = mapped_column(Text)
    assumptions: Mapped[str] = mapped_column(Text)
    confidence: Mapped[str] = mapped_column(String(40), default="High") # High, Medium, Low
    difficulty: Mapped[str] = mapped_column(String(40), default="Medium") # Easy, Medium, High
    priority: Mapped[int] = mapped_column(Integer, default=1)
    status: Mapped[str] = mapped_column(String(40), default="active") # active, in_progress, completed, dismissed


class ActionItem(TimestampedModel):
    __tablename__ = "action_items"
    property_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"), index=True)
    opportunity_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(80), default="efficiency")
    priority: Mapped[str] = mapped_column(String(40), default="High") # High, Medium, Low
    status: Mapped[str] = mapped_column(String(40), default="not_started") # not_started, in_progress, completed, dismissed
    before_metric: Mapped[str] = mapped_column(String(100), default="")
    after_metric: Mapped[str] = mapped_column(String(100), default="")
    observed_saving_inr: Mapped[float] = mapped_column(Float, default=0.0)


class WhatIfScenario(TimestampedModel):
    __tablename__ = "what_if_scenarios"
    property_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"), index=True)
    name: Mapped[str] = mapped_column(String(160), default="Scenario")
    inputs_json: Mapped[Any] = mapped_column(JSON, default=dict)
    outputs_json: Mapped[Any] = mapped_column(JSON, default=dict)
    difference_json: Mapped[Any] = mapped_column(JSON, default=dict)
    annual_impact_inr: Mapped[float] = mapped_column(Float, default=0.0)


class Notification(TimestampedModel):
    __tablename__ = "notifications"
    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    property_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    title: Mapped[str] = mapped_column(String(200))
    message: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(40), default="alert") # alert, saving, bill, system
    severity: Mapped[str] = mapped_column(String(40), default="info")
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)


class TariffVersion(TimestampedModel):
    __tablename__ = "tariff_versions"
    utility: Mapped[str] = mapped_column(String(160), index=True)
    state: Mapped[str] = mapped_column(String(120))
    version: Mapped[str] = mapped_column(String(80))
    status: Mapped[str] = mapped_column(String(40), default="ACTIVE_DISCOM")
    effective_from: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    effective_to: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    rules: Mapped[Any] = mapped_column(JSON, default=dict)
    source_reference: Mapped[Any] = mapped_column(JSON, default=dict)
    verified_by: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)


class ConsumptionRecord(TimestampedModel):
    __tablename__ = "consumption_records"
    meter_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    property_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=func.now(), index=True)
    energy_kwh: Mapped[float] = mapped_column(Float, default=0.0)
    demand_kw: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    power_factor: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    source: Mapped[str] = mapped_column(String(80), default="verified_bill")


class Simulation(TimestampedModel):
    __tablename__ = "simulations"
    property_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"), index=True)
    inputs: Mapped[Any] = mapped_column(JSON, default=dict)
    outputs: Mapped[Any] = mapped_column(JSON, default=dict)
    assumptions: Mapped[Any] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(40), default="calculated")


class AIConversation(TimestampedModel):
    __tablename__ = "ai_conversations"
    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    property_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    locale: Mapped[str] = mapped_column(String(12), default="en")
    consented: Mapped[bool] = mapped_column(Boolean, default=True)
    messages: Mapped[Any] = mapped_column(JSON, default=list)


class AuditLog(TimestampedModel):
    __tablename__ = "audit_logs"
    organization_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    actor_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    action: Mapped[str] = mapped_column(String(120))
    entity_type: Mapped[str] = mapped_column(String(80))
    entity_id: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    detail: Mapped[Any] = mapped_column(JSON, default=dict)
    correlation_id: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    pii_redacted: Mapped[bool] = mapped_column(Boolean, default=True)
