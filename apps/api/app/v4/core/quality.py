from pydantic import BaseModel
from typing import Dict

class DataQualityScore(BaseModel):
    overall_confidence: float
    dimensions: Dict[str, float]
    verification_status: str
    missing_critical_fields: list[str]
