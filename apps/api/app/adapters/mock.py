from __future__ import annotations

from datetime import datetime, timedelta
from decimal import Decimal
from typing import Sequence

from app.adapters.contracts import AdapterHealth, IntervalReading


class MockMeterAdapter:
    name = "mock_meter"

    def health(self) -> AdapterHealth:
        return AdapterHealth(
            name=self.name, connected=True, live=False, detail_key="adapter.mockOnly"
        )

    def read_interval(self, start: datetime, end: datetime) -> Sequence[IntervalReading]:
        readings: list[IntervalReading] = []
        current = start
        while current < end:
            readings.append(
                IntervalReading(
                    timestamp=current,
                    energy_kwh=Decimal("0.50"),
                    demand_kw=Decimal("2.00"),
                    power_factor=Decimal("0.92"),
                    source=self.name,
                )
            )
            current += timedelta(hours=1)
        return readings


class MockMqttAdapter(MockMeterAdapter):
    name = "mock_mqtt"

    def subscribe(self, topic: str) -> None:
        if not topic.strip():
            raise ValueError("topic_required")


class MockModbusAdapter(MockMeterAdapter):
    name = "mock_modbus"

    def read_register(self, address: int) -> Decimal:
        if address < 0:
            raise ValueError("address_required")
        return Decimal("0")


class MockInverterAdapter(MockMeterAdapter):
    name = "mock_inverter"

    def solar_power_kw(self) -> Decimal:
        return Decimal("0")


class MockEvChargerAdapter(MockMeterAdapter):
    name = "mock_ev_charger"

    def charger_power_kw(self) -> Decimal:
        return Decimal("0")


class MockBmsAdapter(MockMeterAdapter):
    name = "mock_bms"

    def state_of_charge(self) -> Decimal:
        return Decimal("0")


class MockBuildingManagementAdapter(MockMeterAdapter):
    name = "mock_building_management"

    def load_state(self) -> dict[str, str]:
        return {"status": "mock_only"}


class MockUtilityApiAdapter:
    name = "mock_utility_api"

    def health(self) -> AdapterHealth:
        return AdapterHealth(
            name=self.name, connected=True, live=False, detail_key="adapter.mockOnly"
        )

    def fetch_tariff_reference(self, utility: str) -> dict[str, str | None]:
        return {"utility": utility, "status": "SAMPLE_NOT_OFFICIAL", "source_reference": None}
