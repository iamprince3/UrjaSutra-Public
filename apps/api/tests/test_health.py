from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_returns_ok_and_request_id() -> None:
    response = client.get("/health", headers={"X-Request-ID": "phase0-test"})
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "UrjaSutra API"
    assert data["application"] == "available"
    assert data["database"] == "active"
    assert response.headers["x-request-id"] == "phase0-test"


def test_unknown_route_uses_safe_error_contract() -> None:
    response = client.get("/missing")
    assert response.status_code == 404
    payload = response.json()
    assert payload["key"] == "errors.http_404"
    assert set(payload) == {"key", "params", "correlation_id"}
    assert response.headers["x-request-id"] == payload["correlation_id"]
