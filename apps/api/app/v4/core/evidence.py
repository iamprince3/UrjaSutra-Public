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
