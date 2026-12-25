from typing import Any

from pydantic import BaseModel, Field


class SafeError(BaseModel):
    key: str
    params: dict[str, Any] = Field(default_factory=dict)
    correlation_id: str
