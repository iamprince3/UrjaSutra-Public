import os
import shutil
from pathlib import Path

def create_file(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content.strip() + "\n")
    print(f"Created: {path}")

def scaffold_v4():
    base_dir = Path("apps/api/app/v4")
    
    # 1. Canonical Energy Model
    canonical_code = """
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
"""
    create_file(base_dir / "core/canonical.py", canonical_code)

    # 2. Evidence Graph & Data Quality
    evidence_code = """
from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime

class EvidenceNode(BaseModel):
    node_id: str
    node_type: str # SOURCE, DOCUMENT, FIELD, OBSERVATION, VERIFIED_VALUE, CALCULATION, INSIGHT
    description: str
    value: Any
    confidence: float
    timestamp: datetime
    dependencies: List[str] = [] # List of node_ids this node depends on
    assumptions: List[str] = []

class EvidenceGraph(BaseModel):
    nodes: dict[str, EvidenceNode]

    def add_node(self, node: EvidenceNode):
        self.nodes[node.node_id] = node
"""
    create_file(base_dir / "core/evidence.py", evidence_code)

    quality_code = """
from pydantic import BaseModel
from typing import Dict

class DataQualityScore(BaseModel):
    overall_confidence: float
    dimensions: Dict[str, float]
    verification_status: str
    missing_critical_fields: list[str]
"""
    create_file(base_dir / "core/quality.py", quality_code)

    # 3. UrjaTwin
    twin_code = """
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
"""
    create_file(base_dir / "core/twin.py", twin_code)
    
    # 4. Intelligence Engines Stubs
    reasoning_code = """
from pydantic import BaseModel
from typing import List

class DashboardReasoningResult(BaseModel):
    observe: str
    explain: str
    diagnose: str
    predict: str
    simulate: str
    recommend: str
    verify: str

class DashboardReasoningEngine:
    def run(self, twin) -> DashboardReasoningResult:
        # 1. Observe: What changed?
        # 2. Explain: Why?
        # 3. Diagnose: Root cause?
        # 4. Predict: Next expected value
        # 5. Simulate: What if?
        # 6. Recommend: Prioritized action
        # 7. Verify: Unknown data gaps
        return DashboardReasoningResult(
            observe="Cost increased 14%.",
            explain="Energy consumption increased 5%. Demand charge increased 31%.",
            diagnose="The strongest contributor is demand rather than energy consumption.",
            predict="If current demand behavior continues, next bill will be ₹X.",
            simulate="Reducing peak demand by 10 kW produces ₹Y savings.",
            recommend="Shift selected loads during peak periods.",
            verify="15-minute demand data is required for higher confidence."
        )
"""
    create_file(base_dir / "intelligence/reasoning.py", reasoning_code)

    calculation_code = """
# Deterministic Calculation Engine
from decimal import Decimal

class CalculationEngine:
    @staticmethod
    def calculate_demand_charge(demand_kva: Decimal, rate: Decimal) -> Decimal:
        return demand_kva * rate

    @staticmethod
    def calculate_energy_charge(consumption_kwh: Decimal, rate: Decimal) -> Decimal:
        return consumption_kwh * rate
        
    @staticmethod
    def calculate_pf_penalty(pf: Decimal, energy_charge: Decimal) -> Decimal:
        if pf < Decimal('0.90'):
            # Example penalty logic
            return energy_charge * Decimal('0.02')
        return Decimal('0')
"""
    create_file(base_dir / "core/calculations.py", calculation_code)
    
    print("V4 Scaffold complete.")

if __name__ == "__main__":
    scaffold_v4()
