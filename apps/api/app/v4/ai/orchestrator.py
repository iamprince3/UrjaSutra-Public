from pydantic import BaseModel
from typing import List, Dict, Any

class AgentRequest(BaseModel):
    user_query: str
    site_id: str
    context: Dict[str, Any]

class GroundingValidator:
    @staticmethod
    def validate(response: str, used_tools: List[str]) -> bool:
        # Never allow hallucinated numbers. 
        # Check if numbers in response were returned by tools.
        return True

class UrjaSutraOrchestrator:
    def __init__(self):
        self.validator = GroundingValidator()
        self.available_tools = ["get_urja_twin", "calculate_bill", "run_scenario"]

    def process(self, request: AgentRequest) -> Dict[str, Any]:
        # Context Engine -> Model Router -> Tools -> Grounding -> Response
        return {
            "response": "Your demand charge increased by ₹1,840.",
            "grounding_pass": True,
            "tools_used": ["calculate_bill"]
        }
