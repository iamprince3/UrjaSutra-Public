from app.engines.demo import opportunities, simulate


def test_opportunities_have_explicit_verification_boundaries() -> None:
    payload = opportunities()
    assert payload["source"] == "DEMO_DATASET_NOT_FOR_BILLING"
    assert all("verification_required" in item for item in payload["items"])


def test_simulation_bounds_inputs() -> None:
    payload = simulate({"solar_kw": 10_000, "battery_kwh": -4, "load_shift_percent": 150})
    assert payload["inputs"]["solar_kw"] == 1000
    assert payload["inputs"]["battery_kwh"] == 0
    assert payload["inputs"]["load_shift_percent"] == 100
    assert payload["outputs"]["grid_energy_kwh_month"] >= 0
