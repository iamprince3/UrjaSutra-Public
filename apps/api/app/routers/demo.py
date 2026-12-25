from __future__ import annotations

from typing import Any

from fastapi import APIRouter, File, UploadFile
from pydantic import BaseModel, Field

from app.engines import demo

router = APIRouter(prefix="/api/v1", tags=["demo-workflows"])


class SimulationRequest(BaseModel):
    solar_kw: float = Field(default=0, ge=0, le=1000)
    battery_kwh: float = Field(default=0, ge=0, le=5000)
    ev_kw: float = Field(default=0, ge=0, le=500)
    load_shift_percent: float = Field(default=0, ge=0, le=100)
    consumption_reduction_percent: float = Field(default=0, ge=0, le=100)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    locale: str = Field(default="en", min_length=2, max_length=8)


@router.get("/demo/dashboard")
def get_dashboard() -> dict[str, Any]:
    return demo.dashboard()


@router.get("/demo/bills")
def get_bills() -> dict[str, Any]:
    return {**demo.source(), "items": demo.bills()}


@router.get("/demo/analysis")
def get_analysis() -> dict[str, Any]:
    return demo.analysis()


@router.get("/demo/opportunities")
def get_opportunities() -> dict[str, Any]:
    return demo.opportunities()


@router.get("/demo/tariffs")
def get_tariffs() -> dict[str, Any]:
    return demo.tariffs()


@router.get("/demo/reports")
def get_reports() -> dict[str, Any]:
    return demo.reports()


@router.get("/demo/audit")
def get_audit() -> dict[str, Any]:
    return demo.audit()


@router.get("/demo/solar-battery")
def get_solar_battery() -> dict[str, Any]:
    return demo.solar_battery()


@router.get("/demo/ev")
def get_ev() -> dict[str, Any]:
    return demo.ev()


@router.get("/demo/alerts")
def get_alerts() -> dict[str, Any]:
    return demo.alerts()


@router.post("/demo/simulate")
def run_simulation(request: SimulationRequest) -> dict[str, Any]:
    return demo.simulate(request.model_dump())


@router.post("/demo/chat")
def chat(request: ChatRequest) -> dict[str, Any]:
    response = demo.chat_answer(request.message)
    response["locale"] = request.locale
    return response


@router.post("/demo/bills/upload")
async def upload_bill(file: UploadFile = File(...)) -> dict[str, Any]:
    content = await file.read()
    size = len(content)
    filename = file.filename or "uploaded-file"
    accepted_types = {"application/pdf", "image/jpeg", "image/png"}
    content_type = file.content_type or "application/octet-stream"
    magic_valid = (
        (content_type == "application/pdf" and content.startswith(b"%PDF"))
        or (content_type == "image/jpeg" and content.startswith(b"\xff\xd8"))
        or (content_type == "image/png" and content.startswith(b"\x89PNG"))
    )
    quality = (
        "pass"
        if size > 0 and content_type in accepted_types and magic_valid and size <= 15 * 1024 * 1024
        else "needs_review"
    )
    return {
        **demo.source(),
        "job_id": "demo-job-upload-001",
        "filename": filename,
        "content_type": content_type,
        "size_bytes": size,
        "magic_valid": magic_valid,
        "quality": quality,
        "av_scan": "not_connected_demo_boundary",
        "stages": [
            {"id": "quality", "status": "completed", "message_key": "upload.stage.quality"},
            {"id": "ocr", "status": "completed", "message_key": "upload.stage.ocr"},
            {"id": "layout", "status": "completed", "message_key": "upload.stage.layout"},
            {"id": "extraction", "status": "completed", "message_key": "upload.stage.extraction"},
            {"id": "validation", "status": "completed", "message_key": "upload.stage.validation"},
            {"id": "tariff", "status": "completed", "message_key": "upload.stage.tariff"},
            {"id": "electrical", "status": "completed", "message_key": "upload.stage.electrical"},
            {"id": "savings", "status": "completed", "message_key": "upload.stage.savings"},
        ],
        "fields": [
            {
                "canonical_id": "units_consumed",
                "value": 3120,
                "unit": "kWh",
                "confidence": 0.96,
                "needs_verification": False,
            },
            {
                "canonical_id": "max_demand_kva",
                "value": 42,
                "unit": "kVA",
                "confidence": 0.74,
                "needs_verification": True,
            },
            {
                "canonical_id": "power_factor",
                "value": 0.91,
                "unit": "PF",
                "confidence": 0.89,
                "needs_verification": True,
            },
            {
                "canonical_id": "total_amount",
                "value": 18470,
                "unit": "INR",
                "confidence": 0.93,
                "needs_verification": False,
            },
        ],
        "next_step_key": "upload.nextStep.verifyFields",
    }


@router.get("/demo/adapters")
def get_adapters() -> dict[str, Any]:
    names = [
        "meter",
        "mqtt",
        "modbus",
        "inverter",
        "ev_charger",
        "bms",
        "building_management",
        "utility_api",
    ]
    return {
        **demo.source(),
        "items": [
            {
                "name": name,
                "status": "mock_available",
                "live": False,
                "contract_key": f"adapter.{name}",
            }
            for name in names
        ],
    }
