from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(tags=["system"])


def get_health_status():
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "application": "available",
        "database": "active",
        "calculation_engine": "active (deterministic)",
        "intelligence_engines": "active (health_score, variance, simulator, advisor)",
        "mode": "PRODUCTION_CUSTOMER_SERVICE"
    }


@router.get("/health")
def health() -> dict[str, object]:
    return get_health_status()


@router.get("/api/health")
def api_health() -> dict[str, object]:
    return get_health_status()


@router.get("/ready")
def ready() -> dict[str, object]:
    status = get_health_status()
    status["status"] = "ready"
    return status
