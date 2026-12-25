from fastapi.testclient import TestClient

from app.factory import create_app

client = TestClient(create_app())


def test_demo_dashboard_is_labelled() -> None:
    response = client.get("/api/v1/demo/dashboard")
    assert response.status_code == 200
    payload = response.json()
    assert payload["mode"] == "demo"
    assert payload["source"] == "DEMO_DATASET_NOT_FOR_BILLING"
    assert len(payload["metrics"]) >= 5


def test_simulation_is_deterministic_and_estimated() -> None:
    request = {
        "solar_kw": 5,
        "battery_kwh": 10,
        "ev_kw": 7,
        "load_shift_percent": 10,
        "consumption_reduction_percent": 5,
    }
    first = client.post("/api/v1/demo/simulate", json=request)
    second = client.post("/api/v1/demo/simulate", json=request)
    assert first.status_code == 200
    assert first.json() == second.json()
    assert first.json()["label_key"] == "simulator.estimateLabel"
    assert first.json()["financials"]["payback_years"] is None


def test_demo_chat_reports_grounding_status() -> None:
    response = client.post(
        "/api/v1/demo/chat", json={"message": "Why is my bill high?", "locale": "en"}
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["provider"] == "demo-rule-based"
    assert payload["grounding"]["status"] == "passed"
    assert payload["grounding"]["source"] == "DEMO_DATASET_NOT_FOR_BILLING"
