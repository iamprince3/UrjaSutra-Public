from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import settings
from app.core.error_handlers import (
    http_exception_handler,
    unhandled_exception_handler,
    validation_exception_handler,
)
from app.core.logging_config import configure_logging
from app.core.request_id import RequestIdMiddleware
from app.core.init_db import init_database

from app.routers.health import router as health_router
from app.routers.auth import router as auth_router
from app.routers.sites import router as sites_router
from app.routers.bills import router as bills_router
from app.routers.dashboard import router as dashboard_router
from app.routers.analytics import router as analytics_router
from app.routers.savings import router as savings_router
from app.routers.simulator import router as simulator_router
from app.routers.advisor import router as advisor_router
from app.routers.actions import router as actions_router
from app.routers.reports import router as reports_router
from app.routers.notifications import router as notifications_router
from app.routers.demo import router as demo_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure database tables and initial verified records exist
    try:
        init_database()
    except Exception as e:
        print(f"[UrjaSutra DB Init] Warning: {e}")
    yield


def create_app() -> FastAPI:
    configure_logging()
    app = FastAPI(
        title="UrjaSutra Electricity Intelligence Platform",
        version=settings.app_version,
        description="Electricity Bill Analyzer, Energy Management System, AI Energy Advisor, and Savings Simulator.",
        lifespan=lifespan
    )
    app.add_middleware(RequestIdMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(Exception, unhandled_exception_handler)

    # Core System
    app.include_router(health_router)

    # Customer Product Routers
    app.include_router(auth_router)
    app.include_router(sites_router)
    app.include_router(bills_router)
    app.include_router(dashboard_router)
    app.include_router(analytics_router)
    app.include_router(savings_router)
    app.include_router(simulator_router)
    app.include_router(advisor_router)
    app.include_router(actions_router)
    app.include_router(reports_router)
    app.include_router(notifications_router)

    # Backwards compatibility / V4 boundary
    app.include_router(demo_router)
    from app.v4.routers.dashboard import router as v4_dashboard_router
    app.include_router(v4_dashboard_router)

    return app
