from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum

class MetricType(str, Enum):
    ENERGY_IMPORT_KWH = "energy_import_kwh"
    ENERGY_EXPORT_KWH = "energy_export_kwh"
    DEMAND_KW = "demand_kw"
    DEMAND_KVA = "demand_kva"
    POWER_FACTOR = "power_factor"
    VOLTAGE = "voltage"
    CURRENT = "current"

class SourceType(str, Enum):
    OCR_BILL = "ocr_bill"
    SMART_METER = "smart_meter"
    INVERTER = "inverter"
    MANUAL = "manual"
    CALCULATION = "calculation"
    SIMULATION = "simulation"

class QualityStatus(str, Enum):
    VERIFIED = "verified"
    EXTRACTED = "extracted"
    ESTIMATED = "estimated"
    MISSING = "missing"
    CONFLICTING = "conflicting"

class EnergyObservation(BaseModel):
    id: str
    timestamp: datetime
    site_id: str
    meter_id: Optional[str] = None
    metric: MetricType
    value: float
    unit: str
    source: SourceType
    quality: QualityStatus
    confidence: float = Field(ge=0.0, le=1.0)
    evidence_id: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)
