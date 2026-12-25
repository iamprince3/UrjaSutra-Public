"""Deterministic demo engines used by the all-phase local release.

This module deliberately contains clearly labelled demo inputs. It is not a tariff
source, an OCR provider, an LLM, or a live utility integration.
"""

from __future__ import annotations

import json
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path
from typing import Any

DEMO_SOURCE = "DEMO_DATASET_NOT_FOR_BILLING"
DEMO_DATE = "2026-10-03"
BASE_BILL = Decimal("19933.00")
BASE_UNITS = Decimal("2938")
BASE_DEMAND = Decimal("40.4")
BASE_PF = Decimal("0.93")


def _decimal(value: Any) -> Decimal:
    return Decimal(str(value))


def _money(value: Any) -> float:
    return float(_decimal(value).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def _number(value: Any) -> float:
    return float(_decimal(value).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def source() -> dict[str, str]:
    return {
        "mode": "demo",
        "source": DEMO_SOURCE,
        "calculation_basis": "DEMO_RULES_ONLY",
        "assumptions_key": "trust.demoAssumptions",
        "last_updated": DEMO_DATE,
    }


def bills() -> list[dict[str, Any]]:
    dataset_path = Path(__file__).with_name("demo_bills.json")
    dataset = json.loads(dataset_path.read_text(encoding="utf-8"))
    return list(dataset["items"])


def dashboard() -> dict[str, Any]:
    current = bills()[0]
    previous = bills()[1]
    bill_change = (
        (_decimal(current["amount_inr"]) - _decimal(previous["amount_inr"]))
        / _decimal(previous["amount_inr"])
    ) * 100
    avg_rate = _decimal(current["amount_inr"]) / _decimal(current["units_kwh"])
    return {
        **source(),
        "profile": {
            "id": "demo-commercial-shop",
            "type": "commercial",
            "name_key": "demo.profileName",
        },
        "metrics": [
            {
                "id": "current_bill",
                "label_key": "dashboard.metric.currentBill",
                "value": current["amount_inr"],
                "unit": "INR",
                "why_key": "why.currentBill",
            },
            {
                "id": "consumption",
                "label_key": "dashboard.metric.consumption",
                "value": current["units_kwh"],
                "unit": "kWh",
                "why_key": "why.consumption",
            },
            {
                "id": "average_rate",
                "label_key": "dashboard.metric.averageRate",
                "value": _number(avg_rate),
                "unit": "INR/kWh",
                "why_key": "why.averageRate",
            },
            {
                "id": "maximum_demand",
                "label_key": "dashboard.metric.maximumDemand",
                "value": current["max_demand_kva"],
                "unit": "kVA",
                "why_key": "why.maximumDemand",
            },
            {
                "id": "power_factor",
                "label_key": "dashboard.metric.powerFactor",
                "value": current["power_factor"],
                "unit": "PF",
                "why_key": "why.powerFactor",
            },
            {
                "id": "month_change",
                "label_key": "dashboard.metric.monthChange",
                "value": _number(bill_change),
                "unit": "%",
                "why_key": "why.monthChange",
            },
        ],
        "breakdown": [
            {"key": "energy", "label_key": "dashboard.breakdown.energy", "amount_inr": 10520},
            {"key": "demand", "label_key": "dashboard.breakdown.demand", "amount_inr": 4120},
            {"key": "fixed", "label_key": "dashboard.breakdown.fixed", "amount_inr": 1680},
            {"key": "taxes", "label_key": "dashboard.breakdown.taxes", "amount_inr": 2150},
        ],
        "trend": [
            {
                "id": row.get("id", f"bill-{row['period']}"),
                "period": row["period"],
                "amount_inr": row.get("amount_inr"),
                "units_kwh": row.get("units_kwh"),
                "max_demand_kva": row.get("max_demand_kva"),
                "power_factor": row.get("power_factor"),
                "confidence": row.get("confidence", "high"),
                "source": row.get("source", "historical_record"),
            }
            for row in bills()
        ],
        "trust": source(),
    }


def analysis() -> dict[str, Any]:
    current = bills()[0]
    previous_year = bills()[6]
    return {
        **source(),
        "available_periods": 12,
        "basis_key": "analysis.demoBasis",
        "trends": {
            "consumption_change_vs_year_ago_percent": _number(
                (_decimal(current["units_kwh"]) - _decimal(previous_year["units_kwh"]))
                / _decimal(previous_year["units_kwh"])
                * 100
            ),
            "bill_change_vs_year_ago_percent": _number(
                (_decimal(current["amount_inr"]) - _decimal(previous_year["amount_inr"]))
                / _decimal(previous_year["amount_inr"])
                * 100
            ),
            "peak_demand_kva": current["max_demand_kva"],
            "lowest_power_factor": min(row["power_factor"] for row in bills()),
        },
        "series": bills(),
        "anomalies": [
            {
                "id": "demo-anomaly-august",
                "severity": "medium",
                "title_key": "analysis.anomaly.billSpike",
                "evidence_keys": [
                    "analysis.evidence.billSpike",
                    "analysis.evidence.demandIncrease",
                ],
                "what_to_check_key": "analysis.anomaly.check",
            },
            {
                "id": "demo-anomaly-pf",
                "severity": "low",
                "title_key": "analysis.anomaly.powerFactor",
                "evidence_keys": ["analysis.evidence.powerFactor"],
                "what_to_check_key": "analysis.anomaly.pfCheck",
            },
        ],
    }


def opportunities() -> dict[str, Any]:
    return {
        **source(),
        "items": [
            {
                "id": "demo-opp-pf",
                "title_key": "opportunity.pf.title",
                "why_key": "opportunity.pf.why",
                "impact": {"min": 420, "max": 900, "currency": "INR", "period": "month"},
                "confidence": "medium",
                "verification_required": True,
                "verifier_type": "electrical_engineer",
                "evidence": [{"field": "power_factor", "value": 0.89}],
                "assumptions_keys": [
                    "opportunity.assumption.demoTariff",
                    "opportunity.assumption.engineer",
                ],
                "next_step_key": "opportunity.pf.nextStep",
            },
            {
                "id": "demo-opp-demand",
                "title_key": "opportunity.demand.title",
                "why_key": "opportunity.demand.why",
                "impact": {"min": 700, "max": 1600, "currency": "INR", "period": "month"},
                "confidence": "medium",
                "verification_required": True,
                "verifier_type": "utility",
                "evidence": [{"field": "max_demand_kva", "value": 44}],
                "assumptions_keys": ["opportunity.assumption.demoTariff"],
                "next_step_key": "opportunity.demand.nextStep",
            },
            {
                "id": "demo-opp-tod",
                "title_key": "opportunity.tod.title",
                "why_key": "opportunity.tod.why",
                "impact": {"min": None, "max": None, "currency": "INR", "period": "month"},
                "confidence": "low",
                "verification_required": True,
                "verifier_type": "utility",
                "evidence": [],
                "assumptions_keys": ["opportunity.assumption.intervalData"],
                "next_step_key": "opportunity.tod.nextStep",
                "needs_information_keys": [
                    "opportunity.missing.intervalData",
                    "opportunity.missing.verifiedTariff",
                ],
            },
        ],
        "ranking_basis_key": "opportunity.rankingBasis",
    }


def tariffs() -> dict[str, Any]:
    utilities = [
        "MSEDCL",
        "GUVNL",
        "KPTCL",
        "TANGEDCO",
        "TSSPDCL",
        "APSPDCL",
        "BSES",
        "UPPCL",
        "JVVNL",
        "WBSEDCL",
    ]
    return {
        **source(),
        "items": [
            {
                "utility": utility,
                "state": "India demo registry",
                "consumer_category": "LT Commercial",
                "version": "SAMPLE-0.1",
                "status": "SAMPLE_NOT_OFFICIAL",
                "effective_from": None,
                "source_reference": {"order_no": None, "commission": None, "url": None},
                "billing_basis": "kWh",
            }
            for utility in utilities
        ],
    }


def simulate(inputs: dict[str, Any]) -> dict[str, Any]:
    solar_kw = max(0.0, min(float(inputs.get("solar_kw", 0)), 1000))
    battery_kwh = max(0.0, min(float(inputs.get("battery_kwh", 0)), 5000))
    ev_kw = max(0.0, min(float(inputs.get("ev_kw", 0)), 500))
    load_shift = max(0.0, min(float(inputs.get("load_shift_percent", 0)), 100))
    reduction = max(0.0, min(float(inputs.get("consumption_reduction_percent", 0)), 100))
    solar_monthly = Decimal(str(solar_kw)) * Decimal("120")
    battery_shift = min(Decimal(str(battery_kwh)) * Decimal("0.90"), BASE_UNITS * Decimal("0.25"))
    ev_load = Decimal(str(ev_kw)) * Decimal("30")
    shifted = min(BASE_UNITS * Decimal(str(load_shift / 100)), BASE_UNITS * Decimal("0.30"))
    reduced = BASE_UNITS * Decimal(str(reduction / 100))
    grid_units = max(
        Decimal("0"), BASE_UNITS - solar_monthly - battery_shift - shifted - reduced + ev_load
    )
    bill_estimate = max(Decimal("0"), BASE_BILL * (grid_units / BASE_UNITS))
    demand = max(
        Decimal("0"),
        BASE_DEMAND
        - Decimal(str(solar_kw)) * Decimal("0.35")
        - Decimal(str(load_shift / 100)) * Decimal("8"),
    )
    annual_impact = (BASE_BILL - bill_estimate) * Decimal("12")
    return {
        **source(),
        "label_key": "simulator.estimateLabel",
        "inputs": {
            "solar_kw": solar_kw,
            "battery_kwh": battery_kwh,
            "ev_kw": ev_kw,
            "load_shift_percent": load_shift,
            "consumption_reduction_percent": reduction,
        },
        "outputs": {
            "grid_energy_kwh_month": _number(grid_units),
            "solar_energy_kwh_month": _number(solar_monthly),
            "battery_shift_kwh_month": _number(battery_shift),
            "ev_energy_kwh_month": _number(ev_load),
            "maximum_demand_kva": _number(demand),
            "estimated_bill_inr_month": _money(bill_estimate),
            "estimated_annual_impact_inr": _money(annual_impact),
        },
        "financials": {"payback_years": None, "npv_inr": None, "irr_percent": None},
        "sensitivity": [
            {
                "variable_key": "simulator.sensitivity.solar",
                "low": _money(bill_estimate * Decimal("0.98")),
                "high": _money(bill_estimate * Decimal("1.02")),
            },
            {
                "variable_key": "simulator.sensitivity.loadShift",
                "low": _money(bill_estimate * Decimal("1.03")),
                "high": _money(bill_estimate * Decimal("0.97")),
            },
        ],
        "calculation_steps": [
            "simulation.baseLoad",
            "simulation.solarGeneration",
            "simulation.gridBalance",
            "simulation.billEstimate",
        ],
        "assumptions_keys": [
            "simulation.assumption.monthlyProfile",
            "simulation.assumption.sampleTariff",
            "simulation.assumption.noCapex",
        ],
    }


def reports() -> dict[str, Any]:
    return {
        **source(),
        "items": [
            {
                "id": "demo-report-monthly",
                "type_key": "reports.type.monthly",
                "status": "ready",
                "period": "2026-10",
                "downloadable": False,
            },
            {
                "id": "demo-report-audit",
                "type_key": "reports.type.audit",
                "status": "preview",
                "period": "2026-Q3",
                "downloadable": False,
            },
            {
                "id": "demo-report-solar",
                "type_key": "reports.type.solar",
                "status": "estimate",
                "period": "demo",
                "downloadable": False,
            },
        ],
        "pdf_note_key": "reports.pdfProviderNote",
    }


def audit() -> dict[str, Any]:
    return {
        **source(),
        "status": "demo_preview",
        "sections": [
            "audit.executiveSummary",
            "audit.energyBaseline",
            "audit.demandProfile",
            "audit.powerFactor",
            "audit.tariffAnalysis",
            "audit.recommendations",
            "audit.verification",
        ],
        "verification_required": True,
        "disclaimer_key": "audit.disclaimer",
    }


def solar_battery() -> dict[str, Any]:
    return {
        **source(),
        "solar": {
            "status": "estimate",
            "range_kwh_month": {"min": 820, "max": 1040},
            "assumptions_keys": [
                "solar.assumption.irradiance",
                "solar.assumption.performanceRatio",
            ],
        },
        "battery": {
            "status": "estimate",
            "shiftable_kwh_month": {"min": 280, "max": 420},
            "assumptions_keys": ["battery.assumption.efficiency", "battery.assumption.soc"],
        },
    }


def ev() -> dict[str, Any]:
    return {
        **source(),
        "status": "estimate",
        "scheduler": "greedy_demo",
        "recommendation_key": "ev.recommendation",
        "inputs_needed_keys": ["ev.input.battery", "ev.input.departure", "ev.input.tariff"],
    }


def alerts() -> dict[str, Any]:
    return {
        **source(),
        "items": [
            {
                "id": "demo-alert-1",
                "severity": "medium",
                "title_key": "alerts.billIncrease",
                "status": "open",
                "action_key": "alerts.checkBill",
            },
            {
                "id": "demo-alert-2",
                "severity": "low",
                "title_key": "alerts.powerFactor",
                "status": "open",
                "action_key": "alerts.checkPf",
            },
        ],
    }


def chat_answer(message: str) -> dict[str, Any]:
    normalized = message.lower()
    if "bill" in normalized or "महंगा" in normalized or "ज़्यादा" in normalized:
        answer_key = "chat.answer.bill"
        tool_key = "get_bill"
    elif "power" in normalized or "factor" in normalized or "pf" in normalized:
        answer_key = "chat.answer.powerFactor"
        tool_key = "get_opportunities"
    else:
        answer_key = "chat.answer.general"
        tool_key = "get_opportunities"
    current = bills()[0]
    return {
        **source(),
        "provider": "demo-rule-based",
        "answer_key": answer_key,
        "tool_calls": [{"tool": tool_key, "status": "completed"}],
        "grounding": {
            "status": "passed",
            "numbers": [current["amount_inr"], current["units_kwh"], current["power_factor"]],
            "source": DEMO_SOURCE,
        },
        "follow_up_keys": ["chat.followUp.upload", "chat.followUp.simulate"],
    }
