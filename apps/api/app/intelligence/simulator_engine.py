"""
UrjaSutra What-If Simulator Engine.
Simulates modifications to:
- Consumption reduction (%)
- Peak demand reduction (kW)
- Target power factor (0.80 - 1.00)
- Solar rooftop capacity (kW)
- Battery storage capacity (kWh)
- Load shifting to off-peak (%)
Provides Current Bill, Scenario Bill, Difference, and Annual Financial Impact.
"""
from typing import Dict, Any


class SimulatorEngine:

    @classmethod
    def simulate(
        cls,
        base_bill_amount: float = 18640.0,
        base_units_kwh: float = 842.0,
        base_demand_kw: float = 96.0,
        base_pf: float = 0.82,
        consumption_reduction_pct: float = 0.0,
        demand_reduction_kw: float = 0.0,
        target_power_factor: float = 0.82,
        solar_capacity_kw: float = 0.0,
        battery_capacity_kwh: float = 0.0,
        load_shift_pct: float = 0.0
    ) -> Dict[str, Any]:
        # Baseline components (scaled from 18,640)
        base_energy_cost = 10820.0 * (base_units_kwh / 842.0)
        base_demand_cost = 4920.0 * (base_demand_kw / 96.0)
        base_fixed_cost = 1200.0
        base_taxes = 1700.0

        # Current PF penalty (penalty exists if < 0.90)
        if base_pf < 0.90:
            base_pf_penalty = round(base_energy_cost * ((0.90 - base_pf) * 100) / 100.0, 2)
        else:
            base_pf_penalty = 0.0

        current_bill = base_bill_amount

        # Scenario adjustments:
        # 1. Consumption reduction
        new_units = max(0.0, base_units_kwh * (1.0 - (consumption_reduction_pct / 100.0)))
        energy_savings = (base_units_kwh - new_units) * 12.85

        # 2. Solar generation offset (approx 120 kWh per kWp per month in India)
        solar_monthly_gen = solar_capacity_kw * 120.0
        solar_energy_savings = min(new_units, solar_monthly_gen) * 11.50 # offset grid draw
        solar_export_credit = max(0.0, solar_monthly_gen - new_units) * 3.50 # net metering export rate
        total_solar_savings = solar_energy_savings + solar_export_credit

        # 3. Demand reduction
        new_demand = max(0.0, base_demand_kw - demand_reduction_kw)
        # 8 kW reduction saves approx ₹1,540/month
        demand_savings = demand_reduction_kw * (1540.0 / 8.0) if demand_reduction_kw > 0 else 0.0

        # 4. Power factor improvement
        new_pf = max(base_pf, target_power_factor)
        if new_pf >= 0.98:
            # Eliminates penalty + earns 1.5% incentive rebate
            pf_savings = base_pf_penalty + (base_energy_cost * 0.015)
        elif new_pf >= 0.90:
            # Eliminates penalty
            pf_savings = base_pf_penalty
        else:
            # Reduced penalty
            old_penalty = base_energy_cost * ((0.90 - base_pf) * 100) / 100.0
            new_penalty = base_energy_cost * ((0.90 - new_pf) * 100) / 100.0
            pf_savings = max(0.0, old_penalty - new_penalty)

        # 5. Battery & Load shifting (TOD savings)
        tod_units_shifted = (new_units * (load_shift_pct / 100.0)) + (battery_capacity_kwh * 25.0) # daily cycle
        tod_savings = min(tod_units_shifted * 1.50, 1800.0) # differential between peak and off-peak is ~₹1.50/kWh

        # Total estimated monthly savings
        total_monthly_savings = round(
            energy_savings + total_solar_savings + demand_savings + pf_savings + tod_savings, 2
        )
        # Cap so bill does not drop below fixed charges
        max_possible_savings = max(0.0, current_bill - base_fixed_cost)
        total_monthly_savings = min(total_monthly_savings, max_possible_savings)

        scenario_bill = round(max(base_fixed_cost, current_bill - total_monthly_savings), 2)
        annual_impact = round(total_monthly_savings * 12.0, 2)

        breakdown = {
            "demand_reduction_saving": round(demand_savings, 2),
            "efficiency_saving": round(energy_savings, 2),
            "pf_improvement_saving": round(pf_savings, 2),
            "solar_generation_saving": round(total_solar_savings, 2),
            "load_shift_saving": round(tod_savings, 2)
        }

        # Human-readable impact narrative
        highlights = []
        if demand_reduction_kw > 0:
            highlights.append(f"Reducing peak demand by {demand_reduction_kw:.0f} kW saves ₹{demand_savings:,.0f}/mo")
        if target_power_factor > base_pf:
            highlights.append(f"Improving PF to {target_power_factor:.2f} saves ₹{pf_savings:,.0f}/mo")
        if solar_capacity_kw > 0:
            highlights.append(f"{solar_capacity_kw:.0f} kWp solar generates ~{solar_monthly_gen:,.0f} kWh/mo saving ₹{total_solar_savings:,.0f}/mo")
        if consumption_reduction_pct > 0:
            highlights.append(f"{consumption_reduction_pct:.0f}% energy efficiency saves ₹{energy_savings:,.0f}/mo")
        if load_shift_pct > 0:
            highlights.append(f"{load_shift_pct:.0f}% off-peak load shifting saves ₹{tod_savings:,.0f}/mo")

        summary_text = "; ".join(highlights) if highlights else "Adjust sliders to simulate potential savings."

        return {
            "current_bill": current_bill,
            "scenario_bill": scenario_bill,
            "monthly_savings": total_monthly_savings,
            "annual_impact": annual_impact,
            "percentage_reduction": round((total_monthly_savings / current_bill * 100), 1) if current_bill > 0 else 0.0,
            "inputs": {
                "consumption_reduction_pct": consumption_reduction_pct,
                "demand_reduction_kw": demand_reduction_kw,
                "target_power_factor": target_power_factor,
                "solar_capacity_kw": solar_capacity_kw,
                "battery_capacity_kwh": battery_capacity_kwh,
                "load_shift_pct": load_shift_pct
            },
            "metrics": {
                "current_demand": base_demand_kw,
                "scenario_demand": new_demand,
                "current_pf": base_pf,
                "scenario_pf": new_pf,
                "current_units": base_units_kwh,
                "scenario_units": round(new_units, 1)
            },
            "savings_breakdown": breakdown,
            "summary": summary_text,
            "assumptions": [
                "Utility tariff structure and slab boundaries remain constant.",
                "Solar generation assumes average 4.2 peak sun hours per day.",
                "Load shifting maintains total process throughput without production loss.",
                "Demand reduction is achieved through load staggering without curtailment."
            ]
        }
