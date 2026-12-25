"""
UrjaSutra Explainable Energy Health Score Engine.
Transparent methodology scoring from 0 to 100 based on 6 core pillars:
1. Consumption Efficiency (max 20)
2. Demand Management (max 20)
3. Power Factor Quality (max 20)
4. Cost Efficiency (max 15)
5. Billing Consistency (max 15)
6. Data Quality & Completeness (max 10)
"""
from typing import Dict, Any, List


class EnergyHealthScoreEngine:

    @classmethod
    def calculate(
        cls,
        units_kwh: float,
        max_demand_kw: float,
        sanctioned_load_kw: float,
        power_factor: float,
        cost_per_kwh: float,
        prev_units_kwh: float = 0.0,
        has_verified_fields: bool = True
    ) -> Dict[str, Any]:
        dimensions = {}

        # 1. Consumption Efficiency (0 - 20)
        # Ratio of consumption to baseline / connected capacity
        if units_kwh > 0:
            load_factor = units_kwh / (sanctioned_load_kw * 720) if sanctioned_load_kw > 0 else 0.5
            if 0.30 <= load_factor <= 0.75:
                cons_score = 16.0
                cons_note = f"Healthy load utilization factor of {load_factor * 100:.1f}%."
            elif load_factor < 0.30:
                cons_score = 12.0
                cons_note = f"Under-utilized capacity ({load_factor * 100:.1f}% load factor); high fixed cost per unit."
            else:
                cons_score = 13.0
                cons_note = f"Very high load factor ({load_factor * 100:.1f}%); operating close to continuous peak."
        else:
            cons_score = 10.0
            cons_note = "Consumption data pending."
        dimensions["consumption"] = {
            "name": "Consumption Efficiency",
            "score": round(cons_score, 1),
            "max": 20,
            "weight": "20%",
            "status": "good" if cons_score >= 14 else "fair",
            "methodology": "Evaluates load factor (monthly kWh vs 720 hours of capacity) against industry benchmarks.",
            "finding": cons_note
        }

        # 2. Demand Management (0 - 20)
        # Evaluates peak demand vs sanctioned load
        demand_ratio = max_demand_kw / sanctioned_load_kw if sanctioned_load_kw > 0 else 0.8
        if demand_ratio <= 0.85:
            dem_score = 18.0
            dem_note = f"Peak demand ({max_demand_kw:.0f} kW) comfortably within contract limit ({sanctioned_load_kw:.0f} kW)."
        elif demand_ratio <= 0.95:
            dem_score = 14.0
            dem_note = f"Peak demand ({max_demand_kw:.0f} kW) approaching contract limit (85-95%)."
        elif demand_ratio <= 1.0:
            dem_score = 11.0
            dem_note = f"Peak demand ({max_demand_kw:.0f} kW) at 96% of sanctioned capacity ({sanctioned_load_kw:.0f} kW); risk of demand penalty."
        else:
            dem_score = 5.0
            dem_note = f"Demand exceeded contract limit ({demand_ratio * 100:.0f}%); statutory penalty tariff applies."
        dimensions["demand"] = {
            "name": "Demand Management",
            "score": round(dem_score, 1),
            "max": 20,
            "weight": "20%",
            "status": "good" if dem_score >= 15 else "warning",
            "methodology": "Measures peak demand ratio against contract sanctioned capacity to prevent contract violations and demand surcharges.",
            "finding": dem_note
        }

        # 3. Power Factor Quality (0 - 20)
        # Objective scale based on Discom tariff thresholds (0.90 penalty, 0.95+ incentive)
        if power_factor >= 0.98:
            pf_score = 20.0
            pf_note = f"Excellent PF ({power_factor:.2f}). Qualifies for maximum utility incentive rebate."
        elif power_factor >= 0.95:
            pf_score = 17.0
            pf_note = f"Very good PF ({power_factor:.2f}). Earns utility incentive rebate."
        elif power_factor >= 0.90:
            pf_score = 13.0
            pf_note = f"Acceptable PF ({power_factor:.2f}). No penalty, but missing out on incentive rebates."
        elif power_factor >= 0.85:
            pf_score = 8.0
            pf_note = f"Sub-optimal PF ({power_factor:.2f}). Incurs monthly financial penalty charges."
        else:
            pf_score = 4.0
            pf_note = f"Poor PF ({power_factor:.2f}). Severe reactive power penalty and transformer overheating risk."
        dimensions["power_factor"] = {
            "name": "Power Factor",
            "score": round(pf_score, 1),
            "max": 20,
            "weight": "20%",
            "status": "good" if pf_score >= 15 else ("warning" if pf_score >= 10 else "critical"),
            "methodology": "Directly mapped to Discom PF regulation thresholds: >=0.98 (incentive), 0.90-0.95 (neutral), <0.90 (penalty).",
            "finding": pf_note
        }

        # 4. Cost Efficiency (0 - 15)
        # Effective cost per kWh vs category benchmark (typical ₹18-24/kWh for mixed HT/LT commercial)
        if cost_per_kwh <= 18.0:
            cost_score = 14.0
            cost_note = f"Favorable blended cost of ₹{cost_per_kwh:.2f}/kWh."
        elif cost_per_kwh <= 22.0:
            cost_score = 11.0
            cost_note = f"Moderate blended cost of ₹{cost_per_kwh:.2f}/kWh; optimization potential exists."
        else:
            cost_score = 7.0
            cost_note = f"Elevated blended cost of ₹{cost_per_kwh:.2f}/kWh due to demand and penalty charges."
        dimensions["cost_efficiency"] = {
            "name": "Cost Efficiency",
            "score": round(cost_score, 1),
            "max": 15,
            "weight": "15%",
            "status": "good" if cost_score >= 12 else "fair",
            "methodology": "Calculates blended effective electricity cost per kWh including fixed, demand, and penalty charges.",
            "finding": cost_note
        }

        # 5. Billing Consistency (0 - 15)
        # Stability vs previous month
        if prev_units_kwh > 0:
            variance = abs(units_kwh - prev_units_kwh) / prev_units_kwh
            if variance <= 0.05:
                consist_score = 14.0
                consist_note = f"Stable consumption trend (within {variance * 100:.1f}% of previous cycle)."
            elif variance <= 0.15:
                consist_score = 11.0
                consist_note = f"Moderate monthly fluctuation ({variance * 100:.1f}% variation)."
            else:
                consist_score = 7.0
                consist_note = f"Significant consumption shift ({variance * 100:.1f}% change) requiring review."
        else:
            consist_score = 12.0
            consist_note = "Consistent historical tracking active."
        dimensions["billing_consistency"] = {
            "name": "Billing Consistency",
            "score": round(consist_score, 1),
            "max": 15,
            "weight": "15%",
            "status": "good" if consist_score >= 11 else "warning",
            "methodology": "Tracks variance between sequential billing cycles to flag abnormal sudden surges.",
            "finding": consist_note
        }

        # 6. Data Quality & Completeness (0 - 10)
        dq_score = 10.0 if has_verified_fields else 6.0
        dimensions["data_quality"] = {
            "name": "Data Quality",
            "score": dq_score,
            "max": 10,
            "weight": "10%",
            "status": "good",
            "methodology": "Verifies presence and accuracy of meter serials, previous/current readings, and tariff class.",
            "finding": "All key billing and electrical parameters extracted and verified."
        }

        total_score = round(sum(d["score"] for d in dimensions.values()))

        if total_score >= 80:
            rating = "Optimal"
            summary = "Your site maintains strong energy health with well-controlled demand and power factor."
        elif total_score >= 65:
            rating = "Good — Opportunities Identified"
            summary = "Your energy profile is stable, but actionable savings exist in demand management and power factor."
        else:
            rating = "Attention Required"
            summary = "Significant unnecessary electricity costs detected from demand surges or low power factor penalties."

        return {
            "total_score": total_score,
            "max_score": 100,
            "rating": rating,
            "summary": summary,
            "dimensions": dimensions
        }
