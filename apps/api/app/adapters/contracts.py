from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from typing import Protocol, Sequence


@dataclass(frozen=True)
class IntervalReading:
    timestamp: datetime
    energy_kwh: Decimal
    demand_kw: Decimal | None = None
    power_factor: Decimal | None = None
    source: str = "unknown"


@dataclass(frozen=True)
class AdapterHealth:
    name: str
    connected: bool
    live: bool
    detail_key: str


class MeterAdapter(Protocol):
    name: str

    def health(self) -> AdapterHealth: ...

    def read_interval(self, start: datetime, end: datetime) -> Sequence[IntervalReading]: ...


class MqttAdapter(MeterAdapter, Protocol):
    def subscribe(self, topic: str) -> None: ...


class ModbusAdapter(MeterAdapter, Protocol):
    def read_register(self, address: int) -> Decimal: ...


class InverterAdapter(MeterAdapter, Protocol):
    def solar_power_kw(self) -> Decimal: ...


class EvChargerAdapter(MeterAdapter, Protocol):
    def charger_power_kw(self) -> Decimal: ...


class BmsAdapter(MeterAdapter, Protocol):
    def state_of_charge(self) -> Decimal: ...


class BuildingManagementAdapter(MeterAdapter, Protocol):
    def load_state(self) -> dict[str, str]: ...


class UtilityApiAdapter(Protocol):
    name: str

    def health(self) -> AdapterHealth: ...

    def fetch_tariff_reference(self, utility: str) -> dict[str, str | None]: ...
