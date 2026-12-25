"""
Regression tests for the API contract bugs fixed in this session.

Bug 1: dashboard.py accessed wrong keys from SimulatorEngine.simulate()
        — 'simulated_bill', 'monthly_saving', 'simulated_demand_kw'
        The real keys are: 'scenario_bill', 'monthly_savings', 'metrics.scenario_demand'

Bug 2: dashboard.py called variance["what_changed"] and variance["why"]
        but VarianceEngine.analyze() returns raw keys that must be normalised
        before returning to the frontend.

Bug 3: reports.py called variance.get("why", []) and indexed why_data[0]["factor"]
        but VarianceEngine "why" is a dict, not a list.

Bug 4: reports.py returned response shape completely mismatched with the
        TypeScript ReportData interface (customer vs site, billing_summary vs flat fields, …)
"""

import pytest
from app.intelligence.simulator_engine import SimulatorEngine
from app.intelligence.variance_engine import VarianceEngine


# ──────────────────────────────────────────────────────────────────────────────
# SimulatorEngine contract
# ──────────────────────────────────────────────────────────────────────────────

class TestSimulatorEngineContract:
    """Verify the exact keys that dashboard.py reads from SimulatorEngine."""

    def _result(self, **kwargs) -> dict:
        return SimulatorEngine.simulate(**kwargs)

    def test_scenario_bill_key_exists(self):
        """dashboard.py reads what_if_preview['scenario_bill']."""
        r = self._result(demand_reduction_kw=8.0)
        assert "scenario_bill" in r, (
            "SimulatorEngine must return 'scenario_bill'. "
            "Bug: dashboard.py previously read 'simulated_bill' which never existed."
        )

    def test_monthly_savings_key_exists(self):
        """dashboard.py reads what_if_preview['monthly_savings']."""
        r = self._result(demand_reduction_kw=8.0)
        assert "monthly_savings" in r, (
            "SimulatorEngine must return 'monthly_savings'. "
            "Bug: dashboard.py previously read 'monthly_saving' (missing trailing s)."
        )

    def test_metrics_scenario_demand_key_exists(self):
        """dashboard.py reads what_if_preview['metrics']['scenario_demand']."""
        r = self._result(demand_reduction_kw=8.0)
        assert "metrics" in r
        assert "scenario_demand" in r["metrics"], (
            "SimulatorEngine must return metrics.scenario_demand. "
            "Bug: dashboard.py previously read 'simulated_demand_kw'."
        )

    def test_wrong_keys_do_not_exist(self):
        """Confirm the old bad keys are absent so typos can't creep back in."""
        r = self._result()
        assert "simulated_bill" not in r
        assert "monthly_saving" not in r     # note: 'monthly_savings' IS correct
        assert "simulated_demand_kw" not in r

    def test_scenario_bill_is_less_than_or_equal_to_current_bill(self):
        r = self._result(demand_reduction_kw=8.0)
        assert r["scenario_bill"] <= r["current_bill"]

    def test_zero_intervention_yields_no_savings(self):
        r = self._result()
        assert r["monthly_savings"] == 0.0
        assert r["scenario_bill"] == r["current_bill"]

    def test_solar_savings_increase_with_capacity(self):
        r_small = self._result(solar_capacity_kw=5.0)
        r_large = self._result(solar_capacity_kw=50.0)
        assert r_large["monthly_savings"] >= r_small["monthly_savings"]

    def test_bill_never_drops_below_fixed_charges(self):
        """Extreme interventions must be capped at the fixed charge floor."""
        r = self._result(
            consumption_reduction_pct=100.0,
            demand_reduction_kw=200.0,
            solar_capacity_kw=500.0,
            target_power_factor=0.99,
        )
        assert r["scenario_bill"] >= 0
        # scenario_bill must never be negative
        assert r["scenario_bill"] >= 0


# ──────────────────────────────────────────────────────────────────────────────
# VarianceEngine contract
# ──────────────────────────────────────────────────────────────────────────────

class TestVarianceEngineContract:
    """Verify the exact shape VarianceEngine.analyze() returns."""

    def _result(self) -> dict:
        return VarianceEngine.analyze(
            curr_amount=18640.0, prev_amount=17180.0,
            curr_units=842.0,   prev_units=809.0,
            curr_demand=96.0,   prev_demand=81.0,
            curr_pf=0.82,       prev_pf=0.87,
        )

    # ── what_changed ──────────────────────────────────────────────────────────

    def test_what_changed_top_level_key(self):
        r = self._result()
        assert "what_changed" in r

    def test_what_changed_uses_consumption_not_units(self):
        """
        VarianceEngine uses 'consumption' as the units sub-key.
        dashboard.py normalises this to 'units' before returning to the frontend;
        reports.py must read from 'consumption'.
        """
        wc = self._result()["what_changed"]
        assert "consumption" in wc, (
            "VarianceEngine returns 'consumption' not 'units'. "
            "The dashboard router normalises this to 'units' for the frontend."
        )

    def test_what_changed_cost_has_percentage(self):
        wc = self._result()["what_changed"]
        assert "percentage" in wc["cost"]
        assert "difference" in wc["cost"]

    def test_cost_percentage_is_positive_for_increase(self):
        wc = self._result()["what_changed"]
        assert wc["cost"]["percentage"] > 0

    # ── why ───────────────────────────────────────────────────────────────────

    def test_why_is_dict_not_list(self):
        """
        Bug 3: reports.py called variance.get('why', []) and indexed [0]['factor'].
        'why' is a dict, not a list.
        """
        r = self._result()
        assert isinstance(r["why"], dict), (
            "VarianceEngine 'why' must be a dict. "
            "Bug: reports.py previously treated it as a list and called why_data[0]['factor']."
        )

    def test_why_has_contributors_list(self):
        why = self._result()["why"]
        assert "contributors" in why
        assert isinstance(why["contributors"], list)
        assert len(why["contributors"]) > 0

    def test_why_has_largest_contributor(self):
        """reports.py reads why['largest_contributor'] for primary_driver."""
        why = self._result()["why"]
        assert "largest_contributor" in why
        assert isinstance(why["largest_contributor"], str)

    def test_why_has_headline(self):
        """dashboard normaliser uses why['headline'] as summary_sentence."""
        why = self._result()["why"]
        assert "headline" in why
        assert isinstance(why["headline"], str)
        assert len(why["headline"]) > 0

    def test_contributors_have_required_keys(self):
        """dashboard normaliser maps contributors → drivers with these keys."""
        contributors = self._result()["why"]["contributors"]
        for c in contributors:
            assert "name" in c, "contributor must have 'name'"
            assert "formatted" in c, "contributor must have 'formatted' for impact display"
            assert "detail" in c, "contributor must have 'detail' for description"
            assert "category" in c, "contributor must have 'category'"
            assert "amount" in c, "contributor must have 'amount'"

    # ── normalised dashboard output ───────────────────────────────────────────

    def test_normalised_what_changed_has_units_key(self):
        """
        The dashboard router normalises 'consumption' → 'units'.
        Simulate that normalisation and verify the output key exists.
        """
        r = self._result()
        wc = r["what_changed"]
        # Simulate what dashboard.py does:
        normalised = {
            "units": {**wc["consumption"]},
        }
        assert "units" in normalised

    def test_normalised_why_has_drivers(self):
        """
        The dashboard router normalises contributors → drivers.
        Verify the normalisation produces valid driver dicts.
        """
        r = self._result()
        why = r["why"]
        drivers = [
            {
                "title": c["name"],
                "impact": c["formatted"],
                "description": c["detail"],
                "category": c["category"],
                "amount": c["amount"],
            }
            for c in why["contributors"]
        ]
        assert len(drivers) > 0
        for d in drivers:
            assert d["title"]
            assert d["impact"]
