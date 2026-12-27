"""Regression for the seeded dashboard's cost-change percentage."""
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.core.database import get_db
from app.core.init_db import seed_database
from app.factory import create_app
from app.models.base import Base


def test_seeded_dashboard_cost_change_matches_variance() -> None:
    # A newly initialized, in-memory synthetic database, independent of any
    # configured site, external API, production credentials or stored data.
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    with Session(engine) as db:
        seed_database(db)

    def isolated_db():
        with Session(engine) as db:
            yield db

    app = create_app()
    app.dependency_overrides[get_db] = isolated_db
    try:
        response = TestClient(app).get("/api/v1/dashboard/default")
        assert response.status_code == 200
        payload = response.json()
        cost = payload["what_changed"]["cost"]
        expected = round((cost["current"] - cost["previous"]) / cost["previous"] * 100, 1)
        assert payload["energy_health"]["cost_change_pct"] == cost["percentage"] == expected
        assert payload["customer"]["name"] == "Demo Customer"
        assert payload["energy_health"]["this_month_cost"] == 18640.0
    finally:
        app.dependency_overrides.clear()
        engine.dispose()
