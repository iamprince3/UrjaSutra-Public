from pydantic import BaseModel, Field
from typing import List, Dict, Optional
from datetime import datetime
from .canonical import EnergyObservation
from .quality import DataQualityScore

class UrjaTwinIdentity(BaseModel):
    user_id: str
    organization_id: Optional[str] = None
    site_id: str
    service_connection_details: dict

class UrjaTwinElectrical(BaseModel):
    current_demand: Optional[EnergyObservation] = None
    current_voltage: Optional[EnergyObservation] = None
    current_pf: Optional[EnergyObservation] = None

class UrjaTwinBilling(BaseModel):
    current_tariff_id: Optional[str] = None
    latest_bill_id: Optional[str] = None
    historical_bills: List[str] = []

class UrjaTwinOperations(BaseModel):
    operating_hours: List[dict] = []
    known_equipment: List[dict] = []
    peak_periods: List[dict] = []

class UrjaTwinDistributedEnergy(BaseModel):
    solar_capacity_kw: Optional[float] = None
    battery_capacity_kwh: Optional[float] = None
    ev_chargers: List[dict] = []

class UrjaTwinIntelligence(BaseModel):
    active_anomalies: List[dict] = []
    active_opportunities: List[dict] = []
    forecast_state: Optional[dict] = None

class UrjaTwin(BaseModel):
    identity: UrjaTwinIdentity
    electrical: UrjaTwinElectrical
    billing: UrjaTwinBilling
    operations: UrjaTwinOperations
    distributed_energy: UrjaTwinDistributedEnergy
    intelligence: UrjaTwinIntelligence
    data_quality: DataQualityScore
    last_updated: datetime = Field(default_factory=datetime.utcnow)
