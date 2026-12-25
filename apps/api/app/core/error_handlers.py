import logging
from typing import Any

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger(__name__)


def correlation_id(request: Request) -> str:
    return getattr(request.state, "request_id", "unknown")


def safe_error(
    request: Request, key: str, params: dict[str, Any] | None = None, status_code: int = 500
) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={
            "key": key,
            "params": params or {},
            "correlation_id": correlation_id(request),
        },
    )


async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    fields = [
        {"location": list(error.get("loc", ())), "type": error.get("type", "invalid")}
        for error in exc.errors()
    ]
    return safe_error(request, "errors.validation", {"fields": fields}, status_code=422)


async def http_exception_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    return safe_error(request, f"errors.http_{exc.status_code}", status_code=exc.status_code)


async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled API exception", extra={"correlation_id": correlation_id(request)})
    return safe_error(request, "errors.internal", status_code=500)
